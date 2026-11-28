package com.omnirental.inventory.controller;

import com.omnirental.inventory.dto.*;
import com.omnirental.inventory.service.WarehouseStockService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class WarehouseStockController {

    private final WarehouseStockService stockService;

    public WarehouseStockController(WarehouseStockService stockService) {
        this.stockService = stockService;
    }

    @GetMapping("/warehouses")
    public ResponseEntity<List<WarehouseResponse>> getAllWarehouses() {
        return ResponseEntity.ok(stockService.getAllWarehouses());
    }

    @PostMapping("/warehouses")
    public ResponseEntity<WarehouseResponse> createWarehouse(@Valid @RequestBody WarehouseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(stockService.createWarehouse(request));
    }

    @GetMapping("/stock")
    public ResponseEntity<List<StockResponse>> getAllStocks() {
        return ResponseEntity.ok(stockService.getAllStocks());
    }

    @GetMapping("/stock/warehouse/{warehouseId}")
    public ResponseEntity<List<StockResponse>> getStocksByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(stockService.getStocksByWarehouse(warehouseId));
    }

    @GetMapping("/stock/product/{productId}")
    public ResponseEntity<List<StockResponse>> getStocksByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(stockService.getStocksByProduct(productId));
    }

    @GetMapping("/stock/{warehouseId}/{productId}")
    public ResponseEntity<StockResponse> getStock(
            @PathVariable Long warehouseId,
            @PathVariable Long productId
    ) {
        return ResponseEntity.ok(stockService.getStock(warehouseId, productId));
    }

    @PostMapping("/stock/adjust")
    public ResponseEntity<StockResponse> adjustStock(@Valid @RequestBody StockAdjustRequest request) {
        return ResponseEntity.ok(stockService.adjustStock(request));
    }

    @PostMapping("/reserve")
    public ResponseEntity<StockResponse> reserveStock(@Valid @RequestBody StockReservationRequest request) {
        return ResponseEntity.ok(stockService.reserveStock(request));
    }

    @PostMapping("/deduct")
    public ResponseEntity<StockResponse> deductStock(@Valid @RequestBody StockReservationRequest request) {
        return ResponseEntity.ok(stockService.deductStock(request));
    }

    @PostMapping("/release")
    public ResponseEntity<StockResponse> releaseStock(@Valid @RequestBody StockReservationRequest request) {
        return ResponseEntity.ok(stockService.releaseStock(request));
    }

    @GetMapping("/alerts/low-stock")
    public ResponseEntity<List<LowStockAlertResponse>> getLowStockAlerts() {
        return ResponseEntity.ok(stockService.getLowStockAlerts());
    }
}
