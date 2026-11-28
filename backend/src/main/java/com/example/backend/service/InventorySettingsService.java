package com.example.backend.service;

import com.example.backend.entity.InventorySettings;
import com.example.backend.repository.InventorySettingsRepository;
import org.springframework.stereotype.Service;

@Service
public class InventorySettingsService {

    private final InventorySettingsRepository inventorySettingsRepository;

    public InventorySettingsService(
            InventorySettingsRepository inventorySettingsRepository
    ) {
        this.inventorySettingsRepository = inventorySettingsRepository;
    }

    // Get global inventory settings
    public InventorySettings getSettings() {

        return inventorySettingsRepository.findById(1L)
                .orElseGet(() -> {

                    InventorySettings settings =
                            new InventorySettings();

                    settings.setGlobalLowStockThreshold(5);

                    return inventorySettingsRepository.save(settings);
                });
    }

    // Update global low stock threshold
    public InventorySettings updateGlobalLowStockThreshold(
            Integer threshold
    ) {

        if (threshold == null || threshold < 1) {
            throw new RuntimeException(
                    "Global threshold must be at least 1"
            );
        }

        InventorySettings settings = getSettings();

        settings.setGlobalLowStockThreshold(threshold);

        return inventorySettingsRepository.save(settings);
    }
}