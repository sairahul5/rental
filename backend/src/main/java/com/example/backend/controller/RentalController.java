package com.example.backend.controller;

import com.example.backend.entity.Rental;
import com.example.backend.service.RentalService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    // Get all rentals
    @GetMapping
    public List<Rental> getAllRentals() {
        return rentalService.getAllRentals();
    }

    // Get rental by ID
    @GetMapping("/{id}")
    public Rental getRentalById(
            @PathVariable Long id
    ) {
        return rentalService.getRentalById(id);
    }

    // Get rentals by customer
    @GetMapping("/customer/{customerId}")
    public List<Rental> getRentalsByCustomer(
            @PathVariable Long customerId
    ) {
        return rentalService.getRentalsByCustomer(customerId);
    }

    // Get rentals by product
    @GetMapping("/product/{productId}")
    public List<Rental> getRentalsByProduct(
            @PathVariable Long productId
    ) {
        return rentalService.getRentalsByProduct(productId);
    }

    // Get rentals by status
    @GetMapping("/status/{status}")
    public List<Rental> getRentalsByStatus(
            @PathVariable String status
    ) {
        return rentalService.getRentalsByStatus(status);
    }

    // Create rental
    @PostMapping
    public Rental createRental(
            @RequestBody Map<String, Object> request
    ) {

        Long customerId =
                ((Number) request.get("customerId")).longValue();

        Long productId =
                ((Number) request.get("productId")).longValue();

        int quantity =
                ((Number) request.get("quantity")).intValue();

        LocalDate rentalStartDate =
                LocalDate.parse(
                        (String) request.get("rentalStartDate")
                );

        LocalDate expectedReturnDate =
                LocalDate.parse(
                        (String) request.get("expectedReturnDate")
                );

        BigDecimal amount =
                request.get("amount") == null
                        ? BigDecimal.ZERO
                        : new BigDecimal(request.get("amount").toString());

        return rentalService.createRental(
                customerId,
                productId,
                quantity,
                rentalStartDate,
                expectedReturnDate,
                amount
        );
    }

    // Return rental
    @PutMapping("/{id}/return")
    public Rental returnRental(
            @PathVariable Long id
    ) {
        return rentalService.returnRental(id);
    }

    // Cancel rental
    @PutMapping("/{id}/cancel")
    public Rental cancelRental(
            @PathVariable Long id
    ) {
        return rentalService.cancelRental(id);
    }
}