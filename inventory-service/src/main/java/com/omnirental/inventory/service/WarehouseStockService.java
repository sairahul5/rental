package com.omnirental.inventory.service;

import com.omnirental.inventory.client.ProductClient;
import com.omnirental.inventory.dto.*;
import com.omnirental.inventory.entity.Warehouse;
import com.omnirental.inventory.entity.WarehouseStock;
import com.omnirental.inventory.repository.WarehouseRepository;
import com.omnirental.inventory.repository.WarehouseStockRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class WarehouseStockService {

    private final WarehouseRepository warehouseRepository;
    private final WarehouseStockRepository stockRepository;
    private final ProductClient productClient;

    public WarehouseStockService(WarehouseRepository warehouseRepository,
                                 WarehouseStockRepository stockRepository,
                                 ProductClient productClient) {
        this.warehouseRepository = warehouseRepository;
        this.stockRepository = stockRepository;
        this.productClient = productClient;
    }

    @PostConstruct
    public void initDefaultWarehouses() {
        if (warehouseRepository.count() == 0) {
            warehouseRepository.save(new Warehouse("WH-EAST", "East Regional Hub", "New York, NY"));
            warehouseRepository.save(new Warehouse("WH-WEST", "West Regional Hub", "Los Angeles, CA"));
            warehouseRepository.save(new Warehouse("WH-CENTRAL", "Central Regional Hub", "Chicago, IL"));
            warehouseRepository.save(new Warehouse("WH-SOUTH", "South Regional Hub", "Dallas, TX"));
        }
    }

    public List<WarehouseResponse> getAllWarehouses() {
        return warehouseRepository.findAll().stream()
                .map(WarehouseResponse::fromEntity)
                .toList();
    }

    public WarehouseResponse createWarehouse(WarehouseRequest request) {
        if (warehouseRepository.existsByCode(request.code())) {
            throw new IllegalArgumentException("Warehouse code already exists: " + request.code());
        }
        Warehouse warehouse = new Warehouse(request.code(), request.name(), request.location());
        return WarehouseResponse.fromEntity(warehouseRepository.save(warehouse));
    }

    @Transactional(readOnly = true)
    public List<StockResponse> getAllStocks() {
        return stockRepository.findAll().stream()
                .map(this::mapToStockResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StockResponse> getStocksByWarehouse(Long warehouseId) {
        return stockRepository.findByWarehouseId(warehouseId).stream()
                .map(this::mapToStockResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StockResponse> getStocksByProduct(Long productId) {
        return stockRepository.findByProductId(productId).stream()
                .map(this::mapToStockResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public StockResponse getStock(Long warehouseId, Long productId) {
        WarehouseStock stock = stockRepository.findByWarehouseIdAndProductId(warehouseId, productId)
                .orElseThrow(() -> new IllegalArgumentException("Stock entry not found for warehouse " + warehouseId + " and product " + productId));
        return mapToStockResponse(stock);
    }

    public StockResponse adjustStock(StockAdjustRequest request) {
        Warehouse warehouse = warehouseRepository.findById(request.warehouseId())
                .orElseThrow(() -> new IllegalArgumentException("Warehouse not found: " + request.warehouseId()));

        WarehouseStock stock = stockRepository.findByWarehouseIdAndProductId(request.warehouseId(), request.productId())
                .orElseGet(() -> new WarehouseStock(
                        request.warehouseId(),
                        request.productId(),
                        request.physicalStock(),
                        request.lowStockThreshold() != null ? request.lowStockThreshold() : 10
                ));

        stock.setPhysicalStock(request.physicalStock());
        stock.setAvailableStock(Math.max(0, request.physicalStock() - stock.getReservedStock()));
        if (request.lowStockThreshold() != null && request.lowStockThreshold() >= 0) {
            stock.setLowStockThreshold(request.lowStockThreshold());
        }

        WarehouseStock saved = stockRepository.save(stock);
        return mapToStockResponse(saved);
    }

    public StockResponse reserveStock(StockReservationRequest request) {
        if (request.quantity() <= 0) {
            throw new IllegalArgumentException("Reservation quantity must be greater than zero");
        }

        WarehouseStock stock = stockRepository.findByWarehouseIdAndProductId(request.warehouseId(), request.productId())
                .orElseThrow(() -> new IllegalArgumentException("No stock entry for product " + request.productId() + " in warehouse " + request.warehouseId()));

        if (stock.getAvailableStock() < request.quantity()) {
            throw new IllegalStateException("Insufficient available stock in warehouse " + request.warehouseId() +
                    ". Available: " + stock.getAvailableStock() + ", Requested: " + request.quantity());
        }

        stock.setAvailableStock(stock.getAvailableStock() - request.quantity());
        stock.setReservedStock(stock.getReservedStock() + request.quantity());

        WarehouseStock saved = stockRepository.save(stock);
        return mapToStockResponse(saved);
    }

    public StockResponse deductStock(StockReservationRequest request) {
        WarehouseStock stock = stockRepository.findByWarehouseIdAndProductId(request.warehouseId(), request.productId())
                .orElseThrow(() -> new IllegalArgumentException("No stock entry for product " + request.productId() + " in warehouse " + request.warehouseId()));

        if (stock.getReservedStock() < request.quantity()) {
            throw new IllegalStateException("Cannot deduct stock: reserved stock is less than deduction quantity");
        }

        stock.setReservedStock(stock.getReservedStock() - request.quantity());
        stock.setPhysicalStock(Math.max(0, stock.getPhysicalStock() - request.quantity()));

        WarehouseStock saved = stockRepository.save(stock);
        return mapToStockResponse(saved);
    }

    public StockResponse releaseStock(StockReservationRequest request) {
        WarehouseStock stock = stockRepository.findByWarehouseIdAndProductId(request.warehouseId(), request.productId())
                .orElseThrow(() -> new IllegalArgumentException("No stock entry for product " + request.productId() + " in warehouse " + request.warehouseId()));

        int releaseQty = Math.min(stock.getReservedStock(), request.quantity());
        stock.setReservedStock(stock.getReservedStock() - releaseQty);
        stock.setAvailableStock(stock.getAvailableStock() + releaseQty);

        WarehouseStock saved = stockRepository.save(stock);
        return mapToStockResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<LowStockAlertResponse> getLowStockAlerts() {
        List<WarehouseStock> lowStocks = stockRepository.findLowStockAlerts();
        return lowStocks.stream().map(stock -> {
            Warehouse warehouse = warehouseRepository.findById(stock.getWarehouseId()).orElse(null);
            ProductClient.ProductDto product = productClient.getProductById(stock.getProductId());

            String whCode = warehouse != null ? warehouse.getCode() : "WH-" + stock.getWarehouseId();
            String whName = warehouse != null ? warehouse.getName() : "Warehouse #" + stock.getWarehouseId();
            String prodName = product != null && product.name() != null ? product.name() : "Product #" + stock.getProductId();
            String prodSku = product != null && product.sku() != null ? product.sku() : "SKU-" + stock.getProductId();

            int deficit = Math.max(0, stock.getLowStockThreshold() - stock.getAvailableStock());
            String severity = stock.getAvailableStock() == 0 ? "CRITICAL" : "WARNING";

            return new LowStockAlertResponse(
                    stock.getWarehouseId(),
                    whCode,
                    whName,
                    stock.getProductId(),
                    prodName,
                    prodSku,
                    stock.getPhysicalStock(),
                    stock.getAvailableStock(),
                    stock.getLowStockThreshold(),
                    deficit,
                    severity,
                    LocalDateTime.now()
            );
        }).toList();
    }

    private StockResponse mapToStockResponse(WarehouseStock stock) {
        Warehouse warehouse = warehouseRepository.findById(stock.getWarehouseId()).orElse(null);
        ProductClient.ProductDto product = productClient.getProductById(stock.getProductId());

        return new StockResponse(
                stock.getId(),
                stock.getWarehouseId(),
                warehouse != null ? warehouse.getCode() : "WH-" + stock.getWarehouseId(),
                warehouse != null ? warehouse.getName() : "Warehouse #" + stock.getWarehouseId(),
                stock.getProductId(),
                product != null ? product.name() : "Product #" + stock.getProductId(),
                product != null ? product.sku() : "SKU-" + stock.getProductId(),
                stock.getPhysicalStock(),
                stock.getAvailableStock(),
                stock.getReservedStock(),
                stock.getLowStockThreshold(),
                stock.isLowStock(),
                stock.getUpdatedAt()
        );
    }
}
