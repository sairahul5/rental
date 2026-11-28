package com.omnirental.rental.repository;

import com.omnirental.rental.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
