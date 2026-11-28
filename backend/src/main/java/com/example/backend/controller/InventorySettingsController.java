package com.example.backend.controller;

import com.example.backend.entity.InventorySettings;
import com.example.backend.service.InventorySettingsService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/inventory/settings")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
})
public class InventorySettingsController {

    private final InventorySettingsService inventorySettingsService;

    public InventorySettingsController(
            InventorySettingsService inventorySettingsService
    ) {
        this.inventorySettingsService = inventorySettingsService;
    }

    // Get global inventory settings
    @GetMapping
    public InventorySettings getSettings() {
        return inventorySettingsService.getSettings();
    }

    // Update global low stock threshold
    @PutMapping("/global-threshold")
    public InventorySettings updateGlobalLowStockThreshold(
            @RequestBody Map<String, Integer> request
    ) {
        Integer threshold =
                request.get("globalLowStockThreshold");

        return inventorySettingsService
                .updateGlobalLowStockThreshold(threshold);
    }
}