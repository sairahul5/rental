package com.omnirental.rental.dto;

public record InventoryResponse(
        Long id,
        Long productId,
        int totalStock,
        int availableStock,
        int rentedStock,
        Integer lowStockThreshold
) {
}
