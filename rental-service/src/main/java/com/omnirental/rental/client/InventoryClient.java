package com.omnirental.rental.client;

import com.omnirental.rental.dto.InventoryResponse;
import com.omnirental.rental.dto.StockChangeRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class InventoryClient {

    private static final String INVENTORY_SERVICE = "http://INVENTORY-SERVICE";

    private final RestClient restClient;

    public InventoryClient(@org.springframework.beans.factory.annotation.Qualifier("loadBalancedRestClientBuilder") RestClient.Builder restClientBuilder) {
        this.restClient = restClientBuilder.baseUrl(INVENTORY_SERVICE).build();
    }

    public InventoryResponse reserve(Long productId, int quantity) {
        return restClient.post()
                .uri("/api/inventory/internal/product/{productId}/reserve", productId)
                .body(new StockChangeRequest(quantity))
                .retrieve()
                .body(InventoryResponse.class);
    }

    public InventoryResponse release(Long productId, int quantity) {
        return restClient.post()
                .uri("/api/inventory/internal/product/{productId}/release", productId)
                .body(new StockChangeRequest(quantity))
                .retrieve()
                .body(InventoryResponse.class);
    }
}
