package com.omnirental.inventory.dto;

import com.omnirental.inventory.entity.Warehouse;

public record WarehouseResponse(
        Long id,
        String code,
        String name,
        String location,
        boolean active
) {
    public static WarehouseResponse fromEntity(Warehouse warehouse) {
        return new WarehouseResponse(
                warehouse.getId(),
                warehouse.getCode(),
                warehouse.getName(),
                warehouse.getLocation(),
                warehouse.isActive()
        );
    }
}
