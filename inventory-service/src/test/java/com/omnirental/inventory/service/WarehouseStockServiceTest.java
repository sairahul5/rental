package com.omnirental.inventory.service;

import com.omnirental.inventory.client.ProductClient;
import com.omnirental.inventory.dto.*;
import com.omnirental.inventory.entity.Warehouse;
import com.omnirental.inventory.entity.WarehouseStock;
import com.omnirental.inventory.repository.WarehouseRepository;
import com.omnirental.inventory.repository.WarehouseStockRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WarehouseStockServiceTest {

    @Mock
    private WarehouseRepository warehouseRepository;

    @Mock
    private WarehouseStockRepository stockRepository;

    @Mock
    private ProductClient productClient;

    @InjectMocks
    private WarehouseStockService stockService;

    private Warehouse warehouse;
    private WarehouseStock stock;

    @BeforeEach
    void setUp() {
        warehouse = new Warehouse("WH-EAST", "East Hub", "New York, NY");
        warehouse.setId(1L);

        stock = new WarehouseStock(1L, 100L, 50, 10);
        stock.setId(10L);
    }

    @Test
    void testReserveStock_Success() {
        StockReservationRequest request = new StockReservationRequest(1L, 100L, 10);

        when(stockRepository.findByWarehouseIdAndProductId(1L, 100L)).thenReturn(Optional.of(stock));
        when(stockRepository.save(any(WarehouseStock.class))).thenAnswer(i -> i.getArgument(0));
        when(warehouseRepository.findById(1L)).thenReturn(Optional.of(warehouse));
        when(productClient.getProductById(100L)).thenReturn(new ProductClient.ProductDto(100L, "SKU-100", "Forklift", "Machinery", new BigDecimal("1000"), "ACTIVE"));

        StockResponse response = stockService.reserveStock(request);

        assertNotNull(response);
        assertEquals(40, response.availableStock());
        assertEquals(10, response.reservedStock());
        assertEquals(50, response.physicalStock());
        verify(stockRepository, times(1)).save(stock);
    }

    @Test
    void testReserveStock_InsufficientStock() {
        StockReservationRequest request = new StockReservationRequest(1L, 100L, 60);

        when(stockRepository.findByWarehouseIdAndProductId(1L, 100L)).thenReturn(Optional.of(stock));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> stockService.reserveStock(request));
        assertTrue(ex.getMessage().contains("Insufficient available stock"));
        verify(stockRepository, never()).save(any(WarehouseStock.class));
    }

    @Test
    void testDeductStock_Success() {
        stock.setAvailableStock(30);
        stock.setReservedStock(20);

        StockReservationRequest request = new StockReservationRequest(1L, 100L, 15);

        when(stockRepository.findByWarehouseIdAndProductId(1L, 100L)).thenReturn(Optional.of(stock));
        when(stockRepository.save(any(WarehouseStock.class))).thenAnswer(i -> i.getArgument(0));

        StockResponse response = stockService.deductStock(request);

        assertEquals(35, response.physicalStock());
        assertEquals(5, response.reservedStock());
    }

    @Test
    void testReleaseStock_Success() {
        stock.setAvailableStock(30);
        stock.setReservedStock(20);

        StockReservationRequest request = new StockReservationRequest(1L, 100L, 10);

        when(stockRepository.findByWarehouseIdAndProductId(1L, 100L)).thenReturn(Optional.of(stock));
        when(stockRepository.save(any(WarehouseStock.class))).thenAnswer(i -> i.getArgument(0));

        StockResponse response = stockService.releaseStock(request);

        assertEquals(40, response.availableStock());
        assertEquals(10, response.reservedStock());
    }

    @Test
    void testAdjustStock_ExistingStock() {
        StockAdjustRequest request = new StockAdjustRequest(1L, 100L, 75, 15);

        when(warehouseRepository.findById(1L)).thenReturn(Optional.of(warehouse));
        when(stockRepository.findByWarehouseIdAndProductId(1L, 100L)).thenReturn(Optional.of(stock));
        when(stockRepository.save(any(WarehouseStock.class))).thenAnswer(i -> i.getArgument(0));

        StockResponse response = stockService.adjustStock(request);

        assertEquals(75, response.physicalStock());
        assertEquals(75, response.availableStock());
        assertEquals(15, response.lowStockThreshold());
    }

    @Test
    void testGetLowStockAlerts() {
        WarehouseStock criticalStock = new WarehouseStock(1L, 100L, 5, 10);
        criticalStock.setAvailableStock(0);

        when(stockRepository.findLowStockAlerts()).thenReturn(List.of(criticalStock));
        when(warehouseRepository.findById(1L)).thenReturn(Optional.of(warehouse));
        when(productClient.getProductById(100L)).thenReturn(new ProductClient.ProductDto(100L, "SKU-100", "Pallet Jack", "Tools", new BigDecimal("500"), "ACTIVE"));

        List<LowStockAlertResponse> alerts = stockService.getLowStockAlerts();

        assertEquals(1, alerts.size());
        assertEquals("CRITICAL", alerts.get(0).severity());
        assertEquals(10, alerts.get(0).deficit());
        assertEquals("WH-EAST", alerts.get(0).warehouseCode());
        assertEquals("Pallet Jack", alerts.get(0).productName());
    }
}
