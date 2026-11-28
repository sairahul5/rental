package com.omnistock.order.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.omnistock.order.dto.OrderItemRequest;
import com.omnistock.order.dto.OrderItemResponse;
import com.omnistock.order.dto.OrderRequest;
import com.omnistock.order.dto.OrderResponse;
import com.omnistock.order.exception.GlobalExceptionHandler;
import com.omnistock.order.service.OrderService;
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
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    @Mock
    private OrderService orderService;

    @InjectMocks
    private OrderController orderController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(orderController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void testCreateOrder() throws Exception {
        OrderRequest request = new OrderRequest(101L, 1L, "123 Main St", List.of(new OrderItemRequest(10L, 2)));
        OrderResponse response = new OrderResponse(
                1L,
                "ORD-20261030-001",
                101L,
                1L,
                "CONFIRMED",
                new BigDecimal("300.00"),
                "123 Main St",
                List.of(new OrderItemResponse(1L, 10L, "SKU-10", "Printer", 2, new BigDecimal("150.00"), new BigDecimal("300.00"))),
                LocalDateTime.now(),
                LocalDateTime.now()
        );

        when(orderService.createOrder(any(OrderRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderNumber").value("ORD-20261030-001"))
                .andExpect(jsonPath("$.totalAmount").value(300.00))
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
    }

    @Test
    void testGetOrderById() throws Exception {
        OrderResponse response = new OrderResponse(
                1L,
                "ORD-20261030-001",
                101L,
                1L,
                "CONFIRMED",
                new BigDecimal("300.00"),
                "123 Main St",
                List.of(),
                LocalDateTime.now(),
                LocalDateTime.now()
        );

        when(orderService.getOrderById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/orders/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.orderNumber").value("ORD-20261030-001"));
    }

    @Test
    void testCancelOrder() throws Exception {
        OrderResponse response = new OrderResponse(
                1L,
                "ORD-20261030-001",
                101L,
                1L,
                "CANCELLED",
                new BigDecimal("300.00"),
                "123 Main St",
                List.of(),
                LocalDateTime.now(),
                LocalDateTime.now()
        );

        when(orderService.cancelOrder(1L)).thenReturn(response);

        mockMvc.perform(post("/api/orders/1/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void testUpdateStatus() throws Exception {
        OrderResponse response = new OrderResponse(
                1L,
                "ORD-20261030-001",
                101L,
                1L,
                "SHIPPED",
                new BigDecimal("300.00"),
                "123 Main St",
                List.of(),
                LocalDateTime.now(),
                LocalDateTime.now()
        );

        when(orderService.updateOrderStatus(eq(1L), eq("SHIPPED"))).thenReturn(response);

        mockMvc.perform(patch("/api/orders/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "SHIPPED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));
    }
}
