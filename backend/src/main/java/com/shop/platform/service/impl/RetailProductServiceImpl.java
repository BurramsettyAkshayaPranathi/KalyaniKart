package com.shop.platform.service.impl;

import com.shop.platform.dto.CatalogDtos.RetailProductDto;
import com.shop.platform.dto.CatalogDtos.RetailProductRequest;
import com.shop.platform.entity.Category;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.RetailProduct;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.CategoryRepository;
import com.shop.platform.repository.RetailProductRepository;
import com.shop.platform.service.RetailProductService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RetailProductServiceImpl implements RetailProductService {

    private final RetailProductRepository retailProductRepository;
    private final CategoryRepository categoryRepository;

    public RetailProductServiceImpl(RetailProductRepository retailProductRepository,
                                    CategoryRepository categoryRepository) {
        this.retailProductRepository = retailProductRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public List<RetailProductDto> getActiveProducts(Long categoryId, String search) {
        List<RetailProduct> products;
        if (search != null && !search.isBlank()) {
            products = retailProductRepository.searchActive(search.trim());
            if (categoryId != null) {
                products = products.stream().filter(p -> p.getCategory().getId().equals(categoryId)).toList();
            }
        } else if (categoryId != null) {
            products = retailProductRepository.findByCategoryIdAndActiveTrueOrderByNameAsc(categoryId);
        } else {
            products = retailProductRepository.findByActiveTrueOrderByFeaturedDescNameAsc();
        }
        return products.stream().map(DtoMapper::toRetailProductDto).toList();
    }

    @Override
    public List<RetailProductDto> getAllProductsAdmin() {
        return retailProductRepository.findAllByOrderByUpdatedAtDesc().stream()
                .map(DtoMapper::toRetailProductDto)
                .toList();
    }

    @Override
    public RetailProductDto getProductById(Long id, boolean includeInactive) {
        RetailProduct product = retailProductRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product not found"));
        if (!includeInactive && !Boolean.TRUE.equals(product.getActive())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Retail product not available");
        }
        return DtoMapper.toRetailProductDto(product);
    }

    @Override
    @Transactional
    public RetailProductDto createProduct(RetailProductRequest request) {
        if (retailProductRepository.existsBySku(request.getSku().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "SKU already exists: " + request.getSku());
        }
        Category category = resolveRetailCategory(request.getCategoryId());
        RetailProduct product = new RetailProduct();
        applyFields(product, request, category);
        return DtoMapper.toRetailProductDto(retailProductRepository.save(product));
    }

    @Override
    @Transactional
    public RetailProductDto updateProduct(Long id, RetailProductRequest request) {
        RetailProduct product = retailProductRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product not found"));
        retailProductRepository.findBySku(request.getSku().trim()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "SKU already exists: " + request.getSku());
            }
        });
        Category category = resolveRetailCategory(request.getCategoryId());
        applyFields(product, request, category);
        return DtoMapper.toRetailProductDto(retailProductRepository.save(product));
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        RetailProduct product = retailProductRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product not found"));
        retailProductRepository.delete(product);
    }

    private Category resolveRetailCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        if (category.getChannel() != ChannelType.RETAIL) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selected category does not belong to Retail channel.");
        }
        return category;
    }

    private void applyFields(RetailProduct product, RetailProductRequest request, Category category) {
        product.setCategory(category);
        product.setSku(request.getSku().trim());
        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setUnitLabel(request.getUnitLabel().trim());
        product.setMrp(request.getMrp());
        product.setRetailPrice(request.getRetailPrice());
        product.setOfferLabel(request.getOfferLabel());
        product.setStockQuantity(request.getStockQuantity());
        product.setLowStockThreshold(request.getLowStockThreshold() != null ? request.getLowStockThreshold() : 15);
        product.setImageUrl(request.getImageUrl());
        product.setFeatured(Boolean.TRUE.equals(request.getFeatured()));
        product.setActive(request.getActive() == null || request.getActive());
    }
}
