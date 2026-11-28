package com.example.backend.service;

import com.example.backend.entity.Product;
import com.example.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final InventoryService inventoryService;

    public ProductService(
            ProductRepository productRepository,
            InventoryService inventoryService
    ) {
        this.productRepository = productRepository;
        this.inventoryService = inventoryService;
    }

    // Add a new product
    public Product addProduct(Product product) {

        // Initially, all entered stock is available
        product.setAvailable(product.getStock());

        // Default product status
        if (product.getStatus() == null || product.getStatus().isEmpty()) {
            product.setStatus("Active");
        }

        // Save product first
        Product savedProduct = productRepository.save(product);

        // Create inventory using the initial stock
        inventoryService.createInventory(savedProduct);

        return savedProduct;
    }

    // Get all products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Get product by ID
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: " + id
                        )
                );
    }

    // Update product details only
    public Product updateProduct(Long id, Product updatedProduct) {

        Product existingProduct = getProductById(id);

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setCategory(updatedProduct.getCategory());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setStatus(updatedProduct.getStatus());

        // Stock is managed only by Inventory

        return productRepository.save(existingProduct);
    }

    // Delete product
    public void deleteProduct(Long id) {

        Product product = getProductById(id);

        productRepository.delete(product);
    }
}