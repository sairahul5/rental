package com.omnistock.order.service;

import com.omnistock.order.client.InventoryClient;
import com.omnistock.order.client.ProductClient;
import com.omnistock.order.dto.OrderItemRequest;
import com.omnistock.order.dto.OrderRequest;
import com.omnistock.order.dto.OrderResponse;
import com.omnistock.order.entity.Order;
import com.omnistock.order.entity.OrderItem;
import com.omnistock.order.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductClient productClient;

    @Mock
    private InventoryClient inventoryClient;

    @InjectMocks
    private OrderService orderService;

    private ProductClient.ProductDto product1;
    private ProductClient.ProductDto product2;

    @BeforeEach
    void setUp() {
        product1 = new ProductClient.ProductDto(10L, "SKU-ELEC-10", "Thermal Printer", "Electronics",
                new BigDecimal("150.00"), "Label printer", "ACTIVE");
        product2 = new ProductClient.ProductDto(20L, "SKU-PACK-20", "Shipping Box 100pk", "Packaging",
                new BigDecimal("40.00"), "Cardboard boxes", "ACTIVE");
    }

    @Test
    void testCreateOrder_Success() {
        OrderRequest request = new OrderRequest(
                101L,
                1L, // East Hub
                "742 Evergreen Terrace",
                List.of(
                        new OrderItemRequest(10L, 2),
                        new OrderItemRequest(20L, 5)
                )
        );

        when(productClient.getProductById(10L)).thenReturn(product1);
        when(productClient.getProductById(20L)).thenReturn(product2);

        when(inventoryClient.reserveStock(1L, 10L, 2)).thenReturn(new InventoryClient.StockChangeResponse(1L, 1L, 10L, 100, 98, 2));
        when(inventoryClient.reserveStock(1L, 20L, 5)).thenReturn(new InventoryClient.StockChangeResponse(2L, 1L, 20L, 200, 195, 5));

        when(orderRepository.save(any(Order.class))).thenAnswer(i -> {
            Order o = i.getArgument(0);
            o.setId(1L);
            return o;
        });

        OrderResponse response = orderService.createOrder(request);

        assertNotNull(response);
        assertEquals(101L, response.customerId());
        assertEquals(1L, response.warehouseId());
        assertEquals("CONFIRMED", response.status());
        // 2 * 150 + 5 * 40 = 300 + 200 = 500
        assertEquals(new BigDecimal("500.00"), response.totalAmount());
        assertEquals(2, response.items().size());

        verify(inventoryClient, times(1)).reserveStock(1L, 10L, 2);
        verify(inventoryClient, times(1)).reserveStock(1L, 20L, 5);
        verify(orderRepository, times(1)).save(any(Order.class));
    }

    @Test
    void testCreateOrder_InventoryReservationFailure_TriggersCompensatoryRollback() {
        OrderRequest request = new OrderRequest(
                101L,
                1L,
                "742 Evergreen Terrace",
                List.of(
                        new OrderItemRequest(10L, 2),
                        new OrderItemRequest(20L, 500) // Out of stock!
                )
        );

        when(productClient.getProductById(10L)).thenReturn(product1);
        when(productClient.getProductById(20L)).thenReturn(product2);

        // First item succeeds
        when(inventoryClient.reserveStock(1L, 10L, 2)).thenReturn(new InventoryClient.StockChangeResponse(1L, 1L, 10L, 100, 98, 2));
        // Second item throws exception
        when(inventoryClient.reserveStock(1L, 20L, 500)).thenThrow(new IllegalStateException("Insufficient available stock"));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> orderService.createOrder(request));
        assertTrue(ex.getMessage().contains("Order placement failed"));

        // Compensatory action: First item MUST be released!
        verify(inventoryClient, times(1)).releaseStock(1L, 10L, 2);
        // Order should NOT be saved
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void testCancelOrder_Success() {
        Order order = new Order("ORD-001", 101L, 1L, "Address");
        order.setId(1L);
        order.setStatus("CONFIRMED");
        order.addItem(new OrderItem(10L, "SKU-10", "Printer", 2, new BigDecimal("150.00")));

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArgument(0));

        OrderResponse response = orderService.cancelOrder(1L);

        assertEquals("CANCELLED", response.status());
        verify(inventoryClient, times(1)).releaseStock(1L, 10L, 2);
    }

    @Test
    void testUpdateOrderStatus_Shipped_DeductsPhysicalStock() {
        Order order = new Order("ORD-001", 101L, 1L, "Address");
        order.setId(1L);
        order.setStatus("CONFIRMED");
        order.addItem(new OrderItem(10L, "SKU-10", "Printer", 2, new BigDecimal("150.00")));

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArgument(0));

        OrderResponse response = orderService.updateOrderStatus(1L, "SHIPPED");

        assertEquals("SHIPPED", response.status());
        verify(inventoryClient, times(1)).deductStock(1L, 10L, 2);
    }
}
