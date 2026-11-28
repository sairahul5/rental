package com.omnirental.rental.dto;

import com.omnirental.rental.entity.Rental;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RentalResponse(
        Long id,
        Long customerId,
        Long productId,
        int quantity,
        LocalDate rentalStartDate,
        LocalDate expectedReturnDate,
        LocalDate actualReturnDate,
        String status,
        BigDecimal amount
) {
    public static RentalResponse from(Rental rental) {
        return new RentalResponse(
                rental.getId(),
                rental.getCustomerId(),
                rental.getProductId(),
                rental.getQuantity(),
                rental.getRentalStartDate(),
                rental.getExpectedReturnDate(),
                rental.getActualReturnDate(),
                rental.getStatus(),
                rental.getAmount()
        );
    }
}
