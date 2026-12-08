package com.shop.platform.service;

import com.shop.platform.dto.CatalogDtos.RetailProductDto;
import com.shop.platform.dto.CatalogDtos.RetailProductRequest;

import java.util.List;

public interface RetailProductService {
    List<RetailProductDto> getActiveProducts(Long categoryId, String search);
    List<RetailProductDto> getAllProductsAdmin();
    RetailProductDto getProductById(Long id, boolean includeInactive);
    RetailProductDto createProduct(RetailProductRequest request);
    RetailProductDto updateProduct(Long id, RetailProductRequest request);
    void deleteProduct(Long id);
}
