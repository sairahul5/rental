package com.example.backend.repository;

import com.example.backend.entity.InventorySettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventorySettingsRepository
        extends JpaRepository<InventorySettings, Long> {
}