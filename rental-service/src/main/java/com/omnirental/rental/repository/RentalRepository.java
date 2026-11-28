package com.omnirental.rental.repository;

import com.omnirental.rental.entity.Rental;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentalRepository extends JpaRepository<Rental, Long> {

    List<Rental> findByCustomerId(Long customerId);

    List<Rental> findByProductId(Long productId);

    List<Rental> findByStatus(String status);
}
