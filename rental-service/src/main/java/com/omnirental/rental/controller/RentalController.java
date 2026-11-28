package com.omnirental.rental.controller;

import com.omnirental.rental.dto.RentalRequest;
import com.omnirental.rental.dto.RentalResponse;
import com.omnirental.rental.service.RentalService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @GetMapping
    public List<RentalResponse> getAll() {
        return rentalService.getAll().stream().map(RentalResponse::from).toList();
    }

    @GetMapping("/{id}")
    public RentalResponse getById(@PathVariable Long id) {
        return RentalResponse.from(rentalService.getById(id));
    }

    @GetMapping("/customer/{customerId}")
    public List<RentalResponse> getByCustomer(@PathVariable Long customerId) {
        return rentalService.getByCustomer(customerId).stream().map(RentalResponse::from).toList();
    }

    @GetMapping("/product/{productId}")
    public List<RentalResponse> getByProduct(@PathVariable Long productId) {
        return rentalService.getByProduct(productId).stream().map(RentalResponse::from).toList();
    }

    @GetMapping("/status/{status}")
    public List<RentalResponse> getByStatus(@PathVariable String status) {
        return rentalService.getByStatus(status).stream().map(RentalResponse::from).toList();
    }

    @PostMapping
    public RentalResponse create(@RequestBody RentalRequest request) {
        return RentalResponse.from(rentalService.create(request));
    }

    @PutMapping("/{id}/return")
    public RentalResponse returnRental(@PathVariable Long id) {
        return RentalResponse.from(rentalService.returnRental(id));
    }

    @PutMapping("/{id}/cancel")
    public RentalResponse cancelRental(@PathVariable Long id) {
        return RentalResponse.from(rentalService.cancelRental(id));
    }

    @GetMapping("/{id}/amount")
    public BigDecimal calculateAmount(@PathVariable Long id) {
        return rentalService.calculateAmount(id);
    }
}
