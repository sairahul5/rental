package com.omnirental.inventory.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {

    @Id
    private Long id;
    private Integer stock;
    private Integer available;

    public Long getId() {
        return id;
    }

    public Integer getStock() {
        return stock;
    }

    public Integer getAvailable() {
        return available;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public void setAvailable(Integer available) {
        this.available = available;
    }
}
