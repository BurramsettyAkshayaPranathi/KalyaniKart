package com.shop.platform.controller;

import com.shop.platform.dto.CatalogDtos.RetailProductDto;
import com.shop.platform.dto.CatalogDtos.RetailProductRequest;
import com.shop.platform.service.RetailProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class RetailProductController {

    private final RetailProductService retailProductService;

    public RetailProductController(RetailProductService retailProductService) {
        this.retailProductService = retailProductService;
    }

    @GetMapping("/api/retail/products")
    public ResponseEntity<List<RetailProductDto>> listActiveProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(retailProductService.getActiveProducts(categoryId, search));
    }

    @GetMapping("/api/retail/products/{id}")
    public ResponseEntity<RetailProductDto> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(retailProductService.getProductById(id, false));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/admin/retail-products")
    public ResponseEntity<List<RetailProductDto>> listAllAdmin() {
        return ResponseEntity.ok(retailProductService.getAllProductsAdmin());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/api/admin/retail-products")
    public ResponseEntity<RetailProductDto> createProduct(@Valid @RequestBody RetailProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(retailProductService.createProduct(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/api/admin/retail-products/{id}")
    public ResponseEntity<RetailProductDto> updateProduct(@PathVariable Long id,
                                                          @Valid @RequestBody RetailProductRequest request) {
        return ResponseEntity.ok(retailProductService.updateProduct(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/api/admin/retail-products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        retailProductService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
