package com.example.backend.service;

import com.example.backend.entity.Inventory;
import com.example.backend.entity.Product;
import com.example.backend.repository.InventoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    // Get all inventory
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    // Get inventory by product ID
    public Inventory getInventoryByProductId(Long productId) {
        return inventoryRepository.findByProductId(productId)
                .orElseThrow(() ->
                        new RuntimeException("Inventory not found")
                );
    }

    // Add new stock
    public Inventory addStock(Long productId, int quantity) {

        if (quantity <= 0) {
            throw new RuntimeException(
                    "Stock quantity must be greater than 0"
            );
        }

        Inventory inventory = getInventoryByProductId(productId);

        inventory.setTotalStock(
                inventory.getTotalStock() + quantity
        );

        inventory.setAvailableStock(
                inventory.getAvailableStock() + quantity
        );

        return inventoryRepository.save(inventory);
    }

    // Set or remove individual low stock threshold
    public Inventory setLowStockThreshold(Long productId, Integer threshold) {

        Inventory inventory = getInventoryByProductId(productId);

        // null means remove the custom threshold
        // and use the global threshold
        if (threshold == null) {
            inventory.setLowStockThreshold(null);
            return inventoryRepository.save(inventory);
        }

        if (threshold < 1) {
            throw new RuntimeException(
                    "Threshold must be at least 1"
            );
        }

        inventory.setLowStockThreshold(threshold);

        return inventoryRepository.save(inventory);
    }

    // Create inventory when a new product is created
    public Inventory createInventory(Product product) {

        Inventory inventory = new Inventory();

        inventory.setProduct(product);
        inventory.setTotalStock(product.getStock());
        inventory.setAvailableStock(product.getStock());
        inventory.setRentedStock(0);

        // null means this product uses the global threshold
        inventory.setLowStockThreshold(null);

        return inventoryRepository.save(inventory);
    }

    // Adjust available stock
    public Inventory adjustStock(Long productId, int availableStock) {

        Inventory inventory = getInventoryByProductId(productId);

        if (availableStock < 0) {
            throw new RuntimeException(
                    "Available stock cannot be negative"
            );
        }

        if (availableStock > inventory.getTotalStock()) {
            throw new RuntimeException(
                    "Available stock cannot exceed total stock"
            );
        }

        inventory.setAvailableStock(availableStock);

        inventory.setRentedStock(
                inventory.getTotalStock() - availableStock
        );

        return inventoryRepository.save(inventory);
    }

    public void createMissingInventory(Product product) {

        if (!inventoryRepository.existsByProductId(product.getId())) {

            Inventory inventory = new Inventory();

            inventory.setProduct(product);
            inventory.setTotalStock(product.getStock());
            inventory.setAvailableStock(product.getAvailable());
            inventory.setRentedStock(
                    product.getStock() - product.getAvailable()
            );

            // null = use global threshold
            inventory.setLowStockThreshold(null);

            inventoryRepository.save(inventory);
        }
    }
}