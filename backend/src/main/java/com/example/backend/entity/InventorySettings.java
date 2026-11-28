package com.example.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "inventory_settings")
public class InventorySettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "global_low_stock_threshold")
    private Integer globalLowStockThreshold;

    public InventorySettings() {
    }

    public InventorySettings(Integer globalLowStockThreshold) {
        this.globalLowStockThreshold = globalLowStockThreshold;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getGlobalLowStockThreshold() {
        return globalLowStockThreshold;
    }

    public void setGlobalLowStockThreshold(Integer globalLowStockThreshold) {
        this.globalLowStockThreshold = globalLowStockThreshold;
    }
}