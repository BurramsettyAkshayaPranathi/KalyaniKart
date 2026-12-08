package com.shop.platform.service;

import com.shop.platform.dto.CatalogDtos.WholesaleProductDto;
import com.shop.platform.dto.CatalogDtos.WholesaleProductRequest;

import java.util.List;

public interface WholesaleProductService {
    List<WholesaleProductDto> getActiveProducts(Long categoryId, String search, boolean showPrices);
    List<WholesaleProductDto> getAllProductsAdmin();
    WholesaleProductDto getProductById(Long id, boolean includeInactive, boolean showPrices);
    WholesaleProductDto createProduct(WholesaleProductRequest request);
    WholesaleProductDto updateProduct(Long id, WholesaleProductRequest request);
    void deleteProduct(Long id);
}
