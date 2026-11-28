package com.omnistock.order.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class InventoryClient {

    private static final Logger log = LoggerFactory.getLogger(InventoryClient.class);

    private final InventoryFeignClient inventoryFeignClient;

    public InventoryClient(InventoryFeignClient inventoryFeignClient) {
        this.inventoryFeignClient = inventoryFeignClient;
    }

    public StockChangeResponse reserveStock(Long warehouseId, Long productId, int quantity) {
        try {
            return inventoryFeignClient.reserveStock(new StockReservationDto(warehouseId, productId, quantity));
        } catch (Exception ex) {
            log.error("Failed to reserve stock for warehouse {} and product {}: {}", warehouseId, productId, ex.getMessage());
            throw new IllegalStateException("Failed to reserve stock: " + ex.getMessage(), ex);
        }
    }

    public StockChangeResponse deductStock(Long warehouseId, Long productId, int quantity) {
        try {
            return inventoryFeignClient.deductStock(new StockReservationDto(warehouseId, productId, quantity));
        } catch (Exception ex) {
            log.error("Failed to deduct stock for warehouse {} and product {}: {}", warehouseId, productId, ex.getMessage());
            throw new IllegalStateException("Failed to deduct stock: " + ex.getMessage(), ex);
        }
    }

    public StockChangeResponse releaseStock(Long warehouseId, Long productId, int quantity) {
        try {
            return inventoryFeignClient.releaseStock(new StockReservationDto(warehouseId, productId, quantity));
        } catch (Exception ex) {
            log.error("Failed to release stock for warehouse {} and product {}: {}", warehouseId, productId, ex.getMessage());
            return null;
        }
    }

    public record StockReservationDto(Long warehouseId, Long productId, Integer quantity) {}
    public record StockChangeResponse(Long id, Long warehouseId, Long productId, int physicalStock, int availableStock, int reservedStock) {}
}
