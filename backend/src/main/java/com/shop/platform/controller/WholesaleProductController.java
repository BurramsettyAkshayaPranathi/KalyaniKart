package com.shop.platform.controller;

import com.shop.platform.dto.CatalogDtos.WholesaleProductDto;
import com.shop.platform.dto.CatalogDtos.WholesaleProductRequest;
import com.shop.platform.security.AuthUserPrincipal;
import com.shop.platform.service.WholesaleProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class WholesaleProductController {

    private final WholesaleProductService wholesaleProductService;

    public WholesaleProductController(WholesaleProductService wholesaleProductService) {
        this.wholesaleProductService = wholesaleProductService;
    }

    @GetMapping("/api/wholesale/products")
    public ResponseEntity<List<WholesaleProductDto>> listActiveProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        boolean showPrices = principal != null && principal.isApprovedWholesaleBuyer();
        return ResponseEntity.ok(wholesaleProductService.getActiveProducts(categoryId, search, showPrices));
    }

    @GetMapping("/api/wholesale/products/{id}")
    public ResponseEntity<WholesaleProductDto> getProduct(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        boolean showPrices = principal != null && principal.isApprovedWholesaleBuyer();
        return ResponseEntity.ok(wholesaleProductService.getProductById(id, false, showPrices));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/admin/wholesale-products")
    public ResponseEntity<List<WholesaleProductDto>> listAllAdmin() {
        return ResponseEntity.ok(wholesaleProductService.getAllProductsAdmin());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/api/admin/wholesale-products")
    public ResponseEntity<WholesaleProductDto> createProduct(@Valid @RequestBody WholesaleProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(wholesaleProductService.createProduct(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/api/admin/wholesale-products/{id}")
    public ResponseEntity<WholesaleProductDto> updateProduct(@PathVariable Long id,
                                                             @Valid @RequestBody WholesaleProductRequest request) {
        return ResponseEntity.ok(wholesaleProductService.updateProduct(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/api/admin/wholesale-products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        wholesaleProductService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
