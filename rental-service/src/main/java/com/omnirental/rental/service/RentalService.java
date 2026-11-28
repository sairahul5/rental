package com.omnirental.rental.service;

import com.omnirental.rental.client.InventoryClient;
import com.omnirental.rental.dto.RentalRequest;
import com.omnirental.rental.entity.Product;
import com.omnirental.rental.entity.Rental;
import com.omnirental.rental.repository.ProductRepository;
import com.omnirental.rental.repository.RentalRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final ProductRepository productRepository;
    private final InventoryClient inventoryClient;

    public RentalService(RentalRepository rentalRepository, ProductRepository productRepository,
                         InventoryClient inventoryClient) {
        this.rentalRepository = rentalRepository;
        this.productRepository = productRepository;
        this.inventoryClient = inventoryClient;
    }

    public List<Rental> getAll() {
        return rentalRepository.findAll();
    }

    public Rental getById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Rental not found with id: " + id));
    }

    public List<Rental> getByCustomer(Long customerId) {
        return rentalRepository.findByCustomerId(customerId);
    }

    public List<Rental> getByProduct(Long productId) {
        return rentalRepository.findByProductId(productId);
    }

    public List<Rental> getByStatus(String status) {
        return rentalRepository.findByStatus(status);
    }

    @Transactional
    public Rental create(RentalRequest request) {
        validateRequest(request);
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + request.productId()));

        inventoryClient.reserve(request.productId(), request.quantity());
        try {
            Rental rental = new Rental();
            rental.setCustomerId(request.customerId());
            rental.setProductId(request.productId());
            rental.setQuantity(request.quantity());
            rental.setRentalStartDate(request.rentalStartDate());
            rental.setExpectedReturnDate(request.expectedReturnDate());
            rental.setStatus("ACTIVE");
            rental.setAmount(calculateAmount(request, product));
            return rentalRepository.save(rental);
        } catch (RuntimeException exception) {
            inventoryClient.release(request.productId(), request.quantity());
            throw exception;
        }
    }

    @Transactional
    public Rental returnRental(Long id) {
        Rental rental = getById(id);
        requireActive(rental);
        inventoryClient.release(rental.getProductId(), rental.getQuantity());
        rental.setStatus("RETURNED");
        rental.setActualReturnDate(java.time.LocalDate.now());
        return rentalRepository.save(rental);
    }

    @Transactional
    public Rental cancelRental(Long id) {
        Rental rental = getById(id);
        requireActive(rental);
        inventoryClient.release(rental.getProductId(), rental.getQuantity());
        rental.setStatus("CANCELLED");
        return rentalRepository.save(rental);
    }

    public BigDecimal calculateAmount(Long id) {
        Rental rental = getById(id);
        Product product = productRepository.findById(rental.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + rental.getProductId()));
        return calculateAmount(rental.getQuantity(), rental.getRentalStartDate(), rental.getExpectedReturnDate(), product);
    }

    private BigDecimal calculateAmount(RentalRequest request, Product product) {
        if (request.amount() != null && request.amount().signum() > 0) {
            return request.amount();
        }
        return calculateAmount(request.quantity(), request.rentalStartDate(), request.expectedReturnDate(), product);
    }

    private BigDecimal calculateAmount(int quantity, java.time.LocalDate start, java.time.LocalDate end, Product product) {
        long days = Math.max(1, ChronoUnit.DAYS.between(start, end));
        BigDecimal price = product.getPrice() == null ? BigDecimal.ZERO : product.getPrice();
        return price.multiply(BigDecimal.valueOf(quantity)).multiply(BigDecimal.valueOf(days));
    }

    private void validateRequest(RentalRequest request) {
        if (request.customerId() == null || request.productId() == null) {
            throw new IllegalArgumentException("Customer ID and product ID are required");
        }
        if (request.quantity() <= 0) {
            throw new IllegalArgumentException("Rental quantity must be greater than 0");
        }
        if (request.rentalStartDate() == null || request.expectedReturnDate() == null) {
            throw new IllegalArgumentException("Rental dates are required");
        }
        if (request.expectedReturnDate().isBefore(request.rentalStartDate())) {
            throw new IllegalArgumentException("Expected return date cannot be before rental start date");
        }
    }

    private void requireActive(Rental rental) {
        if (!"ACTIVE".equalsIgnoreCase(rental.getStatus())) {
            throw new IllegalStateException("Only active rentals can be changed");
        }
    }
}
