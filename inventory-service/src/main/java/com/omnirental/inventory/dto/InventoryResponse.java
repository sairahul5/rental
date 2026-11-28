package com.omnirental.inventory.dto;

import com.omnirental.inventory.entity.Inventory;

public record InventoryResponse(
        Long id,
        Long productId,
        int totalStock,
        int availableStock,
        int rentedStock,
        Integer lowStockThreshold
) {
    public static InventoryResponse from(Inventory inventory) {
        return new InventoryResponse(
                inventory.getId(),
                inventory.getProductId(),
                inventory.getTotalStock(),
                inventory.getAvailableStock(),
                inventory.getRentedStock(),
                inventory.getLowStockThreshold()
        );
    }
}
