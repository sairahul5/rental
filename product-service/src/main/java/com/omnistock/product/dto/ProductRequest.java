package com.omnistock.product.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ProductRequest(
        String sku,

        @NotBlank(message = "Product name is required")
        String name,

        @NotBlank(message = "Category is required")
        String category,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than zero")
        BigDecimal price,

        String description,

        String status,

        Integer stock
) {
    public ProductRequest(String sku, String name, String category, BigDecimal price, String description, String status) {
        this(sku, name, category, price, description, status, 0);
    }
}
