package com.example.backend.service;

import com.example.backend.entity.Inventory;
import com.example.backend.entity.Product;
import com.example.backend.entity.Rental;
import com.example.backend.repository.InventoryRepository;
import com.example.backend.repository.ProductRepository;
import com.example.backend.repository.RentalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;

    public RentalService(
            RentalRepository rentalRepository,
            ProductRepository productRepository,
            InventoryRepository inventoryRepository
    ) {
        this.rentalRepository = rentalRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
    }

    // Get all rentals
    public List<Rental> getAllRentals() {
        return rentalRepository.findAll();
    }

    // Get rental by ID
    public Rental getRentalById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Rental not found with id: " + id
                        )
                );
    }

    // Get rentals by customer
    public List<Rental> getRentalsByCustomer(Long customerId) {
        return rentalRepository.findByCustomerId(customerId);
    }

    // Get rentals by product
    public List<Rental> getRentalsByProduct(Long productId) {
        return rentalRepository.findByProductId(productId);
    }

    // Get rentals by status
    public List<Rental> getRentalsByStatus(String status) {
        return rentalRepository.findByStatus(status);
    }

    // Create a new rental
    @Transactional
    public Rental createRental(
            Long customerId,
            Long productId,
            int quantity,
            LocalDate rentalStartDate,
            LocalDate expectedReturnDate,
            BigDecimal amount
    ) {

        // Validate customer ID
        if (customerId == null) {
            throw new RuntimeException(
                    "Customer ID is required"
            );
        }

        // Validate quantity
        if (quantity <= 0) {
            throw new RuntimeException(
                    "Rental quantity must be greater than 0"
            );
        }

        // Validate dates
        if (rentalStartDate == null) {
            throw new RuntimeException(
                    "Rental start date is required"
            );
        }

        if (expectedReturnDate == null) {
            throw new RuntimeException(
                    "Expected return date is required"
            );
        }

        if (expectedReturnDate.isBefore(rentalStartDate)) {
            throw new RuntimeException(
                    "Expected return date cannot be before rental start date"
            );
        }

        // Find product
        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: " + productId
                        )
                );

        // Find inventory
        Inventory inventory = inventoryRepository
                .findByProductId(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Inventory not found for product: " + productId
                        )
                );

        // Check available stock
        if (quantity > inventory.getAvailableStock()) {
            throw new RuntimeException(
                    "Not enough available stock"
            );
        }

        // Calculate new stock values
        int newAvailableStock =
                inventory.getAvailableStock() - quantity;

        int newRentedStock =
                inventory.getRentedStock() + quantity;

        // Update Inventory
        inventory.setAvailableStock(newAvailableStock);
        inventory.setRentedStock(newRentedStock);

        inventoryRepository.save(inventory);

        // Keep Product synchronized with Inventory
        product.setStock(inventory.getTotalStock());
        product.setAvailable(newAvailableStock);

        productRepository.save(product);

        // Create rental
        Rental rental = new Rental();

        rental.setCustomerId(customerId);
        rental.setProduct(product);
        rental.setQuantity(quantity);
        rental.setRentalStartDate(rentalStartDate);
        rental.setExpectedReturnDate(expectedReturnDate);
        rental.setActualReturnDate(null);
        rental.setStatus("ACTIVE");
        rental.setAmount(amount);

        return rentalRepository.save(rental);
    }

    // Return a rental
    @Transactional
    public Rental returnRental(Long rentalId) {

        Rental rental = getRentalById(rentalId);

        // Rental must currently be active
        if (!"ACTIVE".equalsIgnoreCase(rental.getStatus())) {
            throw new RuntimeException(
                    "Only active rentals can be returned"
            );
        }

        Long productId = rental.getProduct().getId();

        // Find inventory
        Inventory inventory = inventoryRepository
                .findByProductId(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Inventory not found for product: " + productId
                        )
                );

        // Find product
        Product product = productRepository
                .findById(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: " + productId
                        )
                );

        int quantity = rental.getQuantity();

        // Calculate new stock values
        int newAvailableStock =
                inventory.getAvailableStock() + quantity;

        int newRentedStock =
                inventory.getRentedStock() - quantity;

        // Safety validation
        if (newRentedStock < 0) {
            throw new RuntimeException(
                    "Rented stock cannot be negative"
            );
        }

        if (newAvailableStock > inventory.getTotalStock()) {
            throw new RuntimeException(
                    "Available stock cannot exceed total stock"
            );
        }

        // Update Inventory
        inventory.setAvailableStock(newAvailableStock);
        inventory.setRentedStock(newRentedStock);

        inventoryRepository.save(inventory);

        // Keep Product synchronized
        product.setStock(inventory.getTotalStock());
        product.setAvailable(newAvailableStock);

        productRepository.save(product);

        // Update rental
        rental.setStatus("RETURNED");
        rental.setActualReturnDate(LocalDate.now());

        return rentalRepository.save(rental);
    }

    // Cancel an active rental
    @Transactional
    public Rental cancelRental(Long rentalId) {

        Rental rental = getRentalById(rentalId);

        if (!"ACTIVE".equalsIgnoreCase(rental.getStatus())) {
            throw new RuntimeException(
                    "Only active rentals can be cancelled"
            );
        }

        Long productId = rental.getProduct().getId();

        // Find inventory
        Inventory inventory = inventoryRepository
                .findByProductId(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Inventory not found for product: " + productId
                        )
                );

        // Find product
        Product product = productRepository
                .findById(productId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found with id: " + productId
                        )
                );

        int quantity = rental.getQuantity();

        // Calculate new stock values
        int newAvailableStock =
                inventory.getAvailableStock() + quantity;

        int newRentedStock =
                inventory.getRentedStock() - quantity;

        // Safety validation
        if (newRentedStock < 0) {
            throw new RuntimeException(
                    "Rented stock cannot be negative"
            );
        }

        if (newAvailableStock > inventory.getTotalStock()) {
            throw new RuntimeException(
                    "Available stock cannot exceed total stock"
            );
        }

        // Update Inventory
        inventory.setAvailableStock(newAvailableStock);
        inventory.setRentedStock(newRentedStock);

        inventoryRepository.save(inventory);

        // Keep Product synchronized
        product.setStock(inventory.getTotalStock());
        product.setAvailable(newAvailableStock);

        productRepository.save(product);

        // Update rental
        rental.setStatus("CANCELLED");

        return rentalRepository.save(rental);
    }
}