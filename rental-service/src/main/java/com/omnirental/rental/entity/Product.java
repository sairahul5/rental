package com.omnirental.rental.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {

    @Id
    private Long id;
    private BigDecimal price;

    public BigDecimal getPrice() {
        return price;
    }
}
