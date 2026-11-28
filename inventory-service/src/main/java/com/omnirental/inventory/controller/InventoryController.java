package com.omnirental.inventory.controller;

import com.omnirental.inventory.dto.InventoryResponse;
import com.omnirental.inventory.dto.StockChangeRequest;
import com.omnirental.inventory.entity.Inventory;
import com.omnirental.inventory.service.InventoryService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public List<InventoryResponse> getAll() {
        return inventoryService.getAll().stream().map(InventoryResponse::from).toList();
    }

    @GetMapping("/product/{productId}")
    public InventoryResponse getByProduct(@PathVariable Long productId) {
        return InventoryResponse.from(inventoryService.getByProductId(productId));
    }

    @GetMapping("/product/{productId}/availability")
    public Map<String, Object> getAvailability(@PathVariable Long productId) {
        Inventory inventory = inventoryService.getByProductId(productId);
        return Map.of("productId", productId, "available", inventory.getAvailableStock() > 0,
                "availableStock", inventory.getAvailableStock());
    }

    @PostMapping("/product/{productId}/add-stock")
    public InventoryResponse addStock(@PathVariable Long productId, @RequestBody StockChangeRequest request) {
        return InventoryResponse.from(inventoryService.addStock(productId, request.quantity()));
    }

    @PutMapping("/product/{productId}/adjust-stock")
    public InventoryResponse adjustStock(@PathVariable Long productId, @RequestBody Map<String, Integer> request) {
        return InventoryResponse.from(inventoryService.adjustStock(productId, request.get("availableStock")));
    }

    @PutMapping("/product/{productId}/threshold")
    public InventoryResponse setThreshold(@PathVariable Long productId, @RequestBody Map<String, Integer> request) {
        return InventoryResponse.from(inventoryService.setThreshold(productId, request.get("threshold")));
    }

    @PostMapping("/internal/product/{productId}/reserve")
    public InventoryResponse reserve(@PathVariable Long productId, @RequestBody StockChangeRequest request) {
        return InventoryResponse.from(inventoryService.reserve(productId, request.quantity()));
    }

    @PostMapping("/internal/product/{productId}/release")
    public InventoryResponse release(@PathVariable Long productId, @RequestBody StockChangeRequest request) {
        return InventoryResponse.from(inventoryService.release(productId, request.quantity()));
    }
}
