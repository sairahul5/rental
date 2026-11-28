package com.omnistock.product.service;

import com.omnistock.product.dto.ProductRequest;
import com.omnistock.product.dto.ProductResponse;
import com.omnistock.product.entity.Product;
import com.omnistock.product.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import java.util.UUID;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(ProductResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        return ProductResponse.fromEntity(product);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductBySku(String sku) {
        Product product = productRepository.findBySku(sku)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with SKU: " + sku));
        return ProductResponse.fromEntity(product);
    }

    public ProductResponse createProduct(ProductRequest request) {
        String sku = (request.sku() != null && !request.sku().isBlank())
                ? request.sku().trim().toUpperCase()
                : "SKU-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        if (productRepository.existsBySku(sku)) {
            throw new IllegalArgumentException("Product already exists with SKU: " + sku);
        }

        int stock = request.stock() != null ? request.stock() : 0;
        Product product = new Product(
                sku,
                request.name(),
                request.category(),
                request.price(),
                request.description(),
                request.status() != null ? request.status() : "ACTIVE",
                stock,
                stock
        );

        Product saved = productRepository.save(product);
        return ProductResponse.fromEntity(saved);
    }

    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));

        if (request.sku() != null && !request.sku().isBlank()) {
            String newSku = request.sku().trim().toUpperCase();
            if (!product.getSku().equalsIgnoreCase(newSku) && productRepository.existsBySku(newSku)) {
                throw new IllegalArgumentException("Another product already exists with SKU: " + newSku);
            }
            product.setSku(newSku);
        }

        product.setName(request.name());
        product.setCategory(request.category());
        product.setPrice(request.price());
        product.setDescription(request.description());
        if (request.status() != null) {
            product.setStatus(request.status());
        }
        if (request.stock() != null) {
            product.setStock(request.stock());
            if (product.getAvailable() == null || product.getAvailable() > request.stock()) {
                product.setAvailable(request.stock());
            }
        }

        Product updated = productRepository.save(product);
        return ProductResponse.fromEntity(updated);
    }

    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new IllegalArgumentException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }
}
