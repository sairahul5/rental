package com.omnistock.product.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.omnistock.product.dto.ProductRequest;
import com.omnistock.product.dto.ProductResponse;
import com.omnistock.product.exception.GlobalExceptionHandler;
import com.omnistock.product.service.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class ProductControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    @Mock
    private ProductService productService;

    @InjectMocks
    private ProductController productController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(productController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void testGetAllProducts() throws Exception {
        ProductResponse prod = new ProductResponse(1L, "SKU-001", "Pallet Jack", "Warehouse",
                new BigDecimal("450.00"), "Manual hydraulic jack", "ACTIVE",
                LocalDateTime.now(), LocalDateTime.now());

        when(productService.getAllProducts()).thenReturn(List.of(prod));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].sku").value("SKU-001"))
                .andExpect(jsonPath("$[0].name").value("Pallet Jack"));
    }

    @Test
    void testGetProductById() throws Exception {
        ProductResponse prod = new ProductResponse(1L, "SKU-001", "Pallet Jack", "Warehouse",
                new BigDecimal("450.00"), "Manual hydraulic jack", "ACTIVE",
                LocalDateTime.now(), LocalDateTime.now());

        when(productService.getProductById(1L)).thenReturn(prod);

        mockMvc.perform(get("/api/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Pallet Jack"));
    }

    @Test
    void testCreateProduct() throws Exception {
        ProductRequest request = new ProductRequest("SKU-002", "Storage Rack", "Storage",
                new BigDecimal("800.00"), "Heavy duty steel rack", "ACTIVE");
        ProductResponse response = new ProductResponse(2L, "SKU-002", "Storage Rack", "Storage",
                new BigDecimal("800.00"), "Heavy duty steel rack", "ACTIVE",
                LocalDateTime.now(), LocalDateTime.now());

        when(productService.createProduct(any(ProductRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.sku").value("SKU-002"));
    }

    @Test
    void testUpdateProduct() throws Exception {
        ProductRequest request = new ProductRequest("SKU-002", "Storage Rack Pro", "Storage",
                new BigDecimal("850.00"), "Heavy duty rack", "ACTIVE");
        ProductResponse response = new ProductResponse(2L, "SKU-002", "Storage Rack Pro", "Storage",
                new BigDecimal("850.00"), "Heavy duty rack", "ACTIVE",
                LocalDateTime.now(), LocalDateTime.now());

        when(productService.updateProduct(eq(2L), any(ProductRequest.class))).thenReturn(response);

        mockMvc.perform(put("/api/products/2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Storage Rack Pro"));
    }

    @Test
    void testGetProductNotFound() throws Exception {
        when(productService.getProductById(99L)).thenThrow(new IllegalArgumentException("Product not found with id: 99"));

        mockMvc.perform(get("/api/products/99"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Product not found with id: 99"));
    }
}
