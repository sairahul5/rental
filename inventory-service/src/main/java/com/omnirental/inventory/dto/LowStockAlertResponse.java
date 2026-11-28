package com.omnirental.inventory.dto;

import java.time.LocalDateTime;

public record LowStockAlertResponse(
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        Long productId,
        String productName,
        String productSku,
        int physicalStock,
        int availableStock,
        int lowStockThreshold,
        int deficit,
        String severity,
        LocalDateTime timestamp
) {}
