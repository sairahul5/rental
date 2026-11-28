package com.omnirental.rental.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RentalRequest(
        Long customerId,
        Long productId,
        int quantity,
        LocalDate rentalStartDate,
        LocalDate expectedReturnDate,
        BigDecimal amount
) {
}
