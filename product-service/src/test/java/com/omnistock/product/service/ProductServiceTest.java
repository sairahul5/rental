package com.omnistock.product.service;

import com.omnistock.product.dto.ProductRequest;
import com.omnistock.product.dto.ProductResponse;
import com.omnistock.product.entity.Product;
import com.omnistock.product.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    private Product product;

    @BeforeEach
    void setUp() {
        product = new Product("SKU-1001", "Industrial Forklift", "Machinery",
                new BigDecimal("15000.00"), "Heavy duty diesel forklift", "ACTIVE");
        product.setId(1L);
    }

    @Test
    void testGetAllProducts() {
        when(productRepository.findAll()).thenReturn(List.of(product));

        List<ProductResponse> result = productService.getAllProducts();

        assertEquals(1, result.size());
        assertEquals("SKU-1001", result.get(0).sku());
        assertEquals("Industrial Forklift", result.get(0).name());
        verify(productRepository, times(1)).findAll();
    }

    @Test
    void testGetProductById_Success() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        ProductResponse response = productService.getProductById(1L);

        assertNotNull(response);
        assertEquals(1L, response.id());
        assertEquals("Industrial Forklift", response.name());
    }

    @Test
    void testGetProductById_NotFound() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> productService.getProductById(99L));
    }

    @Test
    void testCreateProduct_Success() {
        ProductRequest request = new ProductRequest("SKU-2001", "Barcode Scanner", "Electronics",
                new BigDecimal("299.99"), "Wireless 2D handheld scanner", "ACTIVE");

        when(productRepository.existsBySku("SKU-2001")).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product p = invocation.getArgument(0);
            p.setId(2L);
            return p;
        });

        ProductResponse response = productService.createProduct(request);

        assertNotNull(response);
        assertEquals(2L, response.id());
        assertEquals("SKU-2001", response.sku());
        assertEquals(new BigDecimal("299.99"), response.price());
    }

    @Test
    void testCreateProduct_DuplicateSku() {
        ProductRequest request = new ProductRequest("SKU-1001", "Forklift Duplicate", "Machinery",
                new BigDecimal("12000.00"), "Duplicate", "ACTIVE");

        when(productRepository.existsBySku("SKU-1001")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> productService.createProduct(request));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void testUpdateProduct_Success() {
        ProductRequest request = new ProductRequest("SKU-1001", "Industrial Forklift Pro", "Heavy Machinery",
                new BigDecimal("16500.00"), "Updated specs", "ACTIVE");

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductResponse updated = productService.updateProduct(1L, request);

        assertEquals("Industrial Forklift Pro", updated.name());
        assertEquals(new BigDecimal("16500.00"), updated.price());
    }

    @Test
    void testDeleteProduct_Success() {
        when(productRepository.existsById(1L)).thenReturn(true);
        doNothing().when(productRepository).deleteById(1L);

        assertDoesNotThrow(() -> productService.deleteProduct(1L));
        verify(productRepository, times(1)).deleteById(1L);
    }
}
