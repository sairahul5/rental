package com.example.backend.service;

import com.example.backend.entity.Customer;
import com.example.backend.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Get all customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Get customer by ID
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Customer not found with id: " + id
                        )
                );
    }

    // Create customer
    public Customer createCustomer(Customer customer) {

        if (customer.getFullName() == null ||
                customer.getFullName().trim().isEmpty()) {

            throw new RuntimeException(
                    "Customer name is required"
            );
        }

        if (customer.getEmail() == null ||
                customer.getEmail().trim().isEmpty()) {

            throw new RuntimeException(
                    "Customer email is required"
            );
        }

        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new RuntimeException(
                    "Customer with this email already exists"
            );
        }

        return customerRepository.save(customer);
    }

    // Update customer
    public Customer updateCustomer(
            Long id,
            Customer updatedCustomer
    ) {

        Customer existingCustomer = getCustomerById(id);

        if (updatedCustomer.getFullName() == null ||
                updatedCustomer.getFullName().trim().isEmpty()) {

            throw new RuntimeException(
                    "Customer name is required"
            );
        }

        if (updatedCustomer.getEmail() == null ||
                updatedCustomer.getEmail().trim().isEmpty()) {

            throw new RuntimeException(
                    "Customer email is required"
            );
        }

        if (!existingCustomer.getEmail()
                .equalsIgnoreCase(updatedCustomer.getEmail())
                && customerRepository.existsByEmail(
                updatedCustomer.getEmail())) {

            throw new RuntimeException(
                    "Customer with this email already exists"
            );
        }

        existingCustomer.setFullName(
                updatedCustomer.getFullName()
        );

        existingCustomer.setEmail(
                updatedCustomer.getEmail()
        );

        existingCustomer.setPhone(
                updatedCustomer.getPhone()
        );

        existingCustomer.setAddress(
                updatedCustomer.getAddress()
        );

        return customerRepository.save(existingCustomer);
    }

    // Delete customer
    public void deleteCustomer(Long id) {

        Customer customer = getCustomerById(id);

        customerRepository.delete(customer);
    }
}