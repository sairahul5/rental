package com.omnirental.inventory.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class ProductClient {

    private static final Logger log = LoggerFactory.getLogger(ProductClient.class);

    private final ProductFeignClient productFeignClient;

    public ProductClient(ProductFeignClient productFeignClient) {
        this.productFeignClient = productFeignClient;
    }

    public ProductDto getProductById(Long productId) {
        try {
            return productFeignClient.getProductById(productId);
        } catch (Exception ex) {
            log.warn("Could not retrieve product {} from product-service: {}", productId, ex.getMessage());
            return new ProductDto(productId, "SKU-" + productId, "Product #" + productId, "General", BigDecimal.ZERO, "UNKNOWN");
        }
    }

    public record ProductDto(
            Long id,
            String sku,
            String name,
            String category,
            BigDecimal price,
            String status
    ) {}
}
