package com.example.backend.controller;

import com.example.backend.entity.Customer;
import com.example.backend.service.CustomerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
})
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Get all customers
    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerService.getAllCustomers();
    }

    // Get customer by ID
    @GetMapping("/{id}")
    public Customer getCustomerById(
            @PathVariable Long id
    ) {
        return customerService.getCustomerById(id);
    }

    // Create customer
    @PostMapping
    public Customer createCustomer(
            @RequestBody Customer customer
    ) {
        return customerService.createCustomer(customer);
    }

    // Update customer
    @PutMapping("/{id}")
    public Customer updateCustomer(
            @PathVariable Long id,
            @RequestBody Customer customer
    ) {
        return customerService.updateCustomer(
                id,
                customer
        );
    }

    // Delete customer
    @DeleteMapping("/{id}")
    public void deleteCustomer(
            @PathVariable Long id
    ) {
        customerService.deleteCustomer(id);
    }
}