package com.shop.platform.controller;

import com.shop.platform.dto.CatalogDtos.CategoryDto;
import com.shop.platform.dto.CatalogDtos.CategoryRequest;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/api/categories")
    public ResponseEntity<List<CategoryDto>> getPublicCategories(
            @RequestParam(required = false) ChannelType channel) {
        return ResponseEntity.ok(categoryService.getPublicCategories(channel));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/admin/categories")
    public ResponseEntity<List<CategoryDto>> getAllCategoriesAdmin(
            @RequestParam(required = false) ChannelType channel) {
        return ResponseEntity.ok(categoryService.getAllCategories(channel));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/api/admin/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.createCategory(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/api/admin/categories/{id}")
    public ResponseEntity<CategoryDto> updateCategory(@PathVariable Long id,
                                                      @Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.ok(categoryService.updateCategory(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/api/admin/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
