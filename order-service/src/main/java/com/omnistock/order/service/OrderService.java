package com.omnistock.order.service;

import com.omnistock.order.client.InventoryClient;
import com.omnistock.order.client.ProductClient;
import com.omnistock.order.dto.OrderItemRequest;
import com.omnistock.order.dto.OrderRequest;
import com.omnistock.order.dto.OrderResponse;
import com.omnistock.order.entity.Order;
import com.omnistock.order.entity.OrderItem;
import com.omnistock.order.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final InventoryClient inventoryClient;

    public OrderService(OrderRepository orderRepository,
                        ProductClient productClient,
                        InventoryClient inventoryClient) {
        this.orderRepository = orderRepository;
        this.productClient = productClient;
        this.inventoryClient = inventoryClient;
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));
        return OrderResponse.fromEntity(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByCustomer(Long customerId) {
        return orderRepository.findByCustomerId(customerId).stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByWarehouse(Long warehouseId) {
        return orderRepository.findByWarehouseId(warehouseId).stream()
                .map(OrderResponse::fromEntity)
                .toList();
    }

    public OrderResponse createOrder(OrderRequest request) {
        if (request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item");
        }

        String orderNumber = "ORD-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();

        Order order = new Order(orderNumber, request.customerId(), request.warehouseId(), request.shippingAddress());

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        // 1. Inter-service call to Product Service: Validate each product and fetch details
        for (OrderItemRequest itemReq : request.items()) {
            ProductClient.ProductDto product = productClient.getProductById(itemReq.productId());
            if (product == null) {
                throw new IllegalArgumentException("Product not found with id: " + itemReq.productId());
            }

            BigDecimal unitPrice = product.price() != null ? product.price() : BigDecimal.ZERO;
            OrderItem orderItem = new OrderItem(
                    product.id(),
                    product.sku() != null ? product.sku() : "SKU-" + product.id(),
                    product.name() != null ? product.name() : "Product #" + product.id(),
                    itemReq.quantity(),
                    unitPrice
            );

            total = total.add(orderItem.getSubtotal());
            orderItems.add(orderItem);
        }

        // 2. Inter-service call to Inventory Service: Reserve physical stock in selected warehouse hub
        List<OrderItemRequest> successfulReservations = new ArrayList<>();
        try {
            for (OrderItemRequest itemReq : request.items()) {
                inventoryClient.reserveStock(request.warehouseId(), itemReq.productId(), itemReq.quantity());
                successfulReservations.add(itemReq);
            }
        } catch (Exception ex) {
            log.error("Stock reservation failed during order placement. Initiating compensatory rollback: {}", ex.getMessage());
            // Compensatory rollback: release previously reserved items
            for (OrderItemRequest reserved : successfulReservations) {
                try {
                    inventoryClient.releaseStock(request.warehouseId(), reserved.productId(), reserved.quantity());
                } catch (Exception rollbackEx) {
                    log.error("Failed to release stock during compensation: {}", rollbackEx.getMessage());
                }
            }
            throw new IllegalStateException("Order placement failed due to inventory unavailability: " + ex.getMessage(), ex);
        }

        // 3. Save order and items
        order.setTotalAmount(total);
        for (OrderItem item : orderItems) {
            order.addItem(item);
        }

        Order saved = orderRepository.save(order);
        log.info("Order {} successfully placed for customer {} at warehouse {}", saved.getOrderNumber(), saved.getCustomerId(), saved.getWarehouseId());
        return OrderResponse.fromEntity(saved);
    }

    public OrderResponse cancelOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));

        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalStateException("Order is already cancelled");
        }
        if ("SHIPPED".equalsIgnoreCase(order.getStatus()) || "DELIVERED".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalStateException("Cannot cancel order that has already been shipped or delivered");
        }

        // Release reserved stock back to Inventory Service
        for (OrderItem item : order.getItems()) {
            try {
                inventoryClient.releaseStock(order.getWarehouseId(), item.getProductId(), item.getQuantity());
            } catch (Exception ex) {
                log.warn("Failed to release stock on order cancel: {}", ex.getMessage());
            }
        }

        order.setStatus("CANCELLED");
        Order saved = orderRepository.save(order);
        log.info("Order {} has been cancelled and stock released back to warehouse {}", order.getOrderNumber(), order.getWarehouseId());
        return OrderResponse.fromEntity(saved);
    }

    public OrderResponse updateOrderStatus(Long id, String newStatus) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + id));

        String upperStatus = newStatus.toUpperCase();

        if ("CANCELLED".equals(upperStatus)) {
            return cancelOrder(id);
        }

        // When order is fulfilled / shipped, deduct the reserved physical stock
        if (("SHIPPED".equals(upperStatus) || "FULFILLED".equals(upperStatus))
                && !"SHIPPED".equals(order.getStatus()) && !"FULFILLED".equals(order.getStatus())) {
            for (OrderItem item : order.getItems()) {
                try {
                    inventoryClient.deductStock(order.getWarehouseId(), item.getProductId(), item.getQuantity());
                } catch (Exception ex) {
                    log.warn("Failed to deduct physical stock on order fulfillment: {}", ex.getMessage());
                }
            }
        }

        order.setStatus(upperStatus);
        Order saved = orderRepository.save(order);
        return OrderResponse.fromEntity(saved);
    }
}
