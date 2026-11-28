package com.omnirental.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record StockAdjustRequest(
        @NotNull(message = "Warehouse ID is required")
        Long warehouseId,

        @NotNull(message = "Product ID is required")
        Long productId,

        @NotNull(message = "Physical stock is required")
        @Min(value = 0, message = "Physical stock cannot be negative")
        Integer physicalStock,

        Integer lowStockThreshold
) {}
