package com.omnistock.order.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "INVENTORY-SERVICE")
public interface InventoryFeignClient {

    @PostMapping("/api/inventory/reserve")
    InventoryClient.StockChangeResponse reserveStock(@RequestBody InventoryClient.StockReservationDto request);

    @PostMapping("/api/inventory/deduct")
    InventoryClient.StockChangeResponse deductStock(@RequestBody InventoryClient.StockReservationDto request);

    @PostMapping("/api/inventory/release")
    InventoryClient.StockChangeResponse releaseStock(@RequestBody InventoryClient.StockReservationDto request);
}
