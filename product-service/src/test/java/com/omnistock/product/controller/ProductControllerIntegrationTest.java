package com.omnistock.product.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class ProductControllerIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void testFullProductCrudAndValidation() throws Exception {
        // Negative: invalid product payload (blank name, missing price) -> 400 Bad Request
        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"category\":\"\"}"))
                .andExpect(status().isBadRequest());

        // Create -> 201 Created
        String createPayload = """
                {
                  "sku": "SKU-INT-001",
                  "name": "Barcode Scanner Pro",
                  "category": "Hardware",
                  "price": 199.99,
                  "description": "High-speed warehouse scanner",
                  "status": "ACTIVE",
                  "stock": 25
                }
                """;
        MvcResult createResult = mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long id = created.get("id").asLong();
        assertThat(created.get("sku").asText()).isEqualTo("SKU-INT-001");
        assertThat(created.get("stock").asInt()).isEqualTo(25);

        // Negative: duplicate SKU -> 400 Bad Request
        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().isBadRequest());

        // Read -> 200 OK
        mockMvc.perform(get("/api/products/{id}", id))
                .andExpect(status().isOk());

        // Update -> 200 OK
        String updatePayload = """
                {
                  "sku": "SKU-INT-001",
                  "name": "Barcode Scanner Pro v2",
                  "category": "Hardware",
                  "price": 219.99,
                  "description": "Updated wireless scanner",
                  "status": "ACTIVE",
                  "stock": 30
                }
                """;
        MvcResult updateResult = mockMvc.perform(put("/api/products/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode updated = objectMapper.readTree(updateResult.getResponse().getContentAsString());
        assertThat(updated.get("name").asText()).isEqualTo("Barcode Scanner Pro v2");
        assertThat(updated.get("stock").asInt()).isEqualTo(30);

        // Delete -> 204 No Content
        mockMvc.perform(delete("/api/products/{id}", id))
                .andExpect(status().isNoContent());

        // Verify deleted -> 400 Bad Request (not found)
        mockMvc.perform(get("/api/products/{id}", id))
                .andExpect(status().isBadRequest());
    }
}
