package com.omnirental.inventory.service;

import com.omnirental.inventory.entity.Inventory;
import com.omnirental.inventory.entity.Product;
import com.omnirental.inventory.repository.InventoryRepository;
import com.omnirental.inventory.repository.ProductRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductRepository productRepository;

    public InventoryService(InventoryRepository inventoryRepository, ProductRepository productRepository) {
        this.inventoryRepository = inventoryRepository;
        this.productRepository = productRepository;
    }

    public List<Inventory> getAll() {
        return inventoryRepository.findAll();
    }

    public Inventory getByProductId(Long productId) {
        return inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new IllegalArgumentException("Inventory not found for product: " + productId));
    }

    @Transactional
    public Inventory reserve(Long productId, int quantity) {
        validateQuantity(quantity);
        Inventory inventory = getByProductId(productId);
        if (quantity > inventory.getAvailableStock()) {
            throw new IllegalStateException("Not enough available stock");
        }
        inventory.setAvailableStock(inventory.getAvailableStock() - quantity);
        inventory.setRentedStock(inventory.getRentedStock() + quantity);
        Inventory saved = inventoryRepository.save(inventory);
        syncProduct(productId, saved);
        return saved;
    }

    @Transactional
    public Inventory release(Long productId, int quantity) {
        validateQuantity(quantity);
        Inventory inventory = getByProductId(productId);
        int availableStock = inventory.getAvailableStock() + quantity;
        int rentedStock = inventory.getRentedStock() - quantity;
        if (rentedStock < 0 || availableStock > inventory.getTotalStock()) {
            throw new IllegalStateException("Inventory totals would become invalid");
        }
        inventory.setAvailableStock(availableStock);
        inventory.setRentedStock(rentedStock);
        Inventory saved = inventoryRepository.save(inventory);
        syncProduct(productId, saved);
        return saved;
    }

    @Transactional
    public Inventory addStock(Long productId, int quantity) {
        validateQuantity(quantity);
        Inventory inventory = getByProductId(productId);
        inventory.setTotalStock(inventory.getTotalStock() + quantity);
        inventory.setAvailableStock(inventory.getAvailableStock() + quantity);
        Inventory saved = inventoryRepository.save(inventory);
        syncProduct(productId, saved);
        return saved;
    }

    @Transactional
    public Inventory adjustStock(Long productId, int availableStock) {
        if (availableStock < 0) {
            throw new IllegalArgumentException("Available stock cannot be negative");
        }
        Inventory inventory = getByProductId(productId);
        if (availableStock > inventory.getTotalStock()) {
            throw new IllegalArgumentException("Available stock cannot exceed total stock");
        }
        inventory.setAvailableStock(availableStock);
        inventory.setRentedStock(inventory.getTotalStock() - availableStock);
        Inventory saved = inventoryRepository.save(inventory);
        syncProduct(productId, saved);
        return saved;
    }

    @Transactional
    public Inventory setThreshold(Long productId, Integer threshold) {
        if (threshold != null && threshold < 1) {
            throw new IllegalArgumentException("Threshold must be at least 1");
        }
        Inventory inventory = getByProductId(productId);
        inventory.setLowStockThreshold(threshold);
        return inventoryRepository.save(inventory);
    }

    private void syncProduct(Long productId, Inventory inventory) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        product.setStock(inventory.getTotalStock());
        product.setAvailable(inventory.getAvailableStock());
        productRepository.save(product);
    }

    private void validateQuantity(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }
    }
}
