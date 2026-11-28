package com.omnirental.inventory.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.omnirental.inventory.dto.*;
import com.omnirental.inventory.exception.GlobalExceptionHandler;
import com.omnirental.inventory.service.WarehouseStockService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class WarehouseStockControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    @Mock
    private WarehouseStockService stockService;

    @InjectMocks
    private WarehouseStockController stockController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(stockController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void testGetAllWarehouses() throws Exception {
        WarehouseResponse wh = new WarehouseResponse(1L, "WH-EAST", "East Regional Hub", "New York", true);
        when(stockService.getAllWarehouses()).thenReturn(List.of(wh));

        mockMvc.perform(get("/api/inventory/warehouses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].code").value("WH-EAST"));
    }

    @Test
    void testGetAllStocks() throws Exception {
        StockResponse stock = new StockResponse(1L, 1L, "WH-EAST", "East Hub", 10L,
                "Scanner", "SKU-SCAN", 50, 45, 5, 10, false, LocalDateTime.now());
        when(stockService.getAllStocks()).thenReturn(List.of(stock));

        mockMvc.perform(get("/api/inventory/stock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].productSku").value("SKU-SCAN"));
    }

    @Test
    void testReserveStock() throws Exception {
        StockReservationRequest request = new StockReservationRequest(1L, 10L, 5);
        StockResponse stock = new StockResponse(1L, 1L, "WH-EAST", "East Hub", 10L,
                "Scanner", "SKU-SCAN", 50, 40, 10, 10, false, LocalDateTime.now());

        when(stockService.reserveStock(any(StockReservationRequest.class))).thenReturn(stock);

        mockMvc.perform(post("/api/inventory/reserve")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableStock").value(40))
                .andExpect(jsonPath("$.reservedStock").value(10));
    }

    @Test
    void testGetLowStockAlerts() throws Exception {
        LowStockAlertResponse alert = new LowStockAlertResponse(1L, "WH-EAST", "East Hub", 10L,
                "Scanner", "SKU-SCAN", 5, 2, 10, 8, "WARNING", LocalDateTime.now());
        when(stockService.getLowStockAlerts()).thenReturn(List.of(alert));

        mockMvc.perform(get("/api/inventory/alerts/low-stock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].severity").value("WARNING"))
                .andExpect(jsonPath("$[0].deficit").value(8));
    }
}
