package com.omnirental.inventory.dto;

import java.time.LocalDateTime;

public record StockResponse(
        Long id,
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        Long productId,
        String productName,
        String productSku,
        int physicalStock,
        int availableStock,
        int reservedStock,
        int lowStockThreshold,
        boolean lowStock,
        LocalDateTime updatedAt
) {}
