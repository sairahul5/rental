package com.omnirental.inventory.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "inventory")
public class Inventory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false, unique = true)
    private Long productId;

    private int totalStock;
    private int availableStock;
    private int rentedStock;
    private Integer lowStockThreshold;

    public Long getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public int getTotalStock() {
        return totalStock;
    }

    public int getAvailableStock() {
        return availableStock;
    }

    public int getRentedStock() {
        return rentedStock;
    }

    public Integer getLowStockThreshold() {
        return lowStockThreshold;
    }

    public void setTotalStock(int totalStock) {
        this.totalStock = totalStock;
    }

    public void setAvailableStock(int availableStock) {
        this.availableStock = availableStock;
    }

    public void setRentedStock(int rentedStock) {
        this.rentedStock = rentedStock;
    }

    public void setLowStockThreshold(Integer lowStockThreshold) {
        this.lowStockThreshold = lowStockThreshold;
    }
}
