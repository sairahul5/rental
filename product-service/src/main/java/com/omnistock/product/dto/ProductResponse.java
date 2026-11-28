package com.omnistock.product.dto;

import com.omnistock.product.entity.Product;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductResponse(
        Long id,
        String sku,
        String name,
        String category,
        BigDecimal price,
        String description,
        String status,
        Integer stock,
        Integer available,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public ProductResponse(Long id, String sku, String name, String category, BigDecimal price, String description, String status, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this(id, sku, name, category, price, description, status, 0, 0, createdAt, updatedAt);
    }

    public static ProductResponse fromEntity(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSku(),
                product.getName(),
                product.getCategory(),
                product.getPrice(),
                product.getDescription(),
                product.getStatus(),
                product.getStock() != null ? product.getStock() : 0,
                product.getAvailable() != null ? product.getAvailable() : 0,
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
