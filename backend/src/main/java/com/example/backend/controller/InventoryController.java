package com.example.backend.controller;

import com.example.backend.entity.Inventory;
import com.example.backend.service.InventoryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
})
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    // Get all inventory
    @GetMapping
    public List<Inventory> getAllInventory() {
        return inventoryService.getAllInventory();
    }

    // Get inventory for a specific product
    @GetMapping("/product/{productId}")
    public Inventory getInventoryByProductId(
            @PathVariable Long productId
    ) {
        return inventoryService.getInventoryByProductId(productId);
    }

    // Add new stock
    @PostMapping("/product/{productId}/add-stock")
    public Inventory addStock(
            @PathVariable Long productId,
            @RequestBody Map<String, Integer> request
    ) {
        int quantity = request.get("quantity");

        return inventoryService.addStock(productId, quantity);
    }

    // Adjust available stock
    @PutMapping("/product/{productId}/adjust-stock")
    public Inventory adjustStock(
            @PathVariable Long productId,
            @RequestBody Map<String, Integer> request
    ) {
        int availableStock = request.get("availableStock");

        return inventoryService.adjustStock(
                productId,
                availableStock
        );
    }

    // Set individual low stock threshold
    @PutMapping("/product/{productId}/threshold")
    public Inventory setLowStockThreshold(
            @PathVariable Long productId,
            @RequestBody Map<String, Integer> request
    ) {
        Integer threshold = request.get("threshold");

        return inventoryService.setLowStockThreshold(
                productId,
                threshold
        );
    }
}