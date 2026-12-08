package com.shop.platform.service.impl;

import com.shop.platform.dto.CatalogDtos.WholesaleProductDto;
import com.shop.platform.dto.CatalogDtos.WholesaleProductRequest;
import com.shop.platform.entity.Category;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.WholesaleProduct;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.CategoryRepository;
import com.shop.platform.repository.WholesaleProductRepository;
import com.shop.platform.service.WholesaleProductService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class WholesaleProductServiceImpl implements WholesaleProductService {

    private final WholesaleProductRepository wholesaleProductRepository;
    private final CategoryRepository categoryRepository;

    public WholesaleProductServiceImpl(WholesaleProductRepository wholesaleProductRepository,
                                       CategoryRepository categoryRepository) {
        this.wholesaleProductRepository = wholesaleProductRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public List<WholesaleProductDto> getActiveProducts(Long categoryId, String search, boolean showPrices) {
        List<WholesaleProduct> products;
        if (search != null && !search.isBlank()) {
            products = wholesaleProductRepository.searchActive(search.trim());
            if (categoryId != null) {
                products = products.stream().filter(p -> p.getCategory().getId().equals(categoryId)).toList();
            }
        } else if (categoryId != null) {
            products = wholesaleProductRepository.findByCategoryIdAndActiveTrueOrderByNameAsc(categoryId);
        } else {
            products = wholesaleProductRepository.findByActiveTrueOrderByFeaturedDescNameAsc();
        }
        return products.stream().map(p -> DtoMapper.toWholesaleProductDto(p, showPrices)).toList();
    }

    @Override
    public List<WholesaleProductDto> getAllProductsAdmin() {
        return wholesaleProductRepository.findAllByOrderByUpdatedAtDesc().stream()
                .map(p -> DtoMapper.toWholesaleProductDto(p, true))
                .toList();
    }

    @Override
    public WholesaleProductDto getProductById(Long id, boolean includeInactive, boolean showPrices) {
        WholesaleProduct product = wholesaleProductRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not found"));
        if (!includeInactive && !Boolean.TRUE.equals(product.getActive())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not available");
        }
        return DtoMapper.toWholesaleProductDto(product, showPrices);
    }

    @Override
    @Transactional
    public WholesaleProductDto createProduct(WholesaleProductRequest request) {
        if (wholesaleProductRepository.existsBySku(request.getSku().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "SKU already exists: " + request.getSku());
        }
        Category category = resolveWholesaleCategory(request.getCategoryId());
        WholesaleProduct product = new WholesaleProduct();
        applyFields(product, request, category);
        return DtoMapper.toWholesaleProductDto(wholesaleProductRepository.save(product), true);
    }

    @Override
    @Transactional
    public WholesaleProductDto updateProduct(Long id, WholesaleProductRequest request) {
        WholesaleProduct product = wholesaleProductRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not found"));
        wholesaleProductRepository.findBySku(request.getSku().trim()).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "SKU already exists: " + request.getSku());
            }
        });
        Category category = resolveWholesaleCategory(request.getCategoryId());
        applyFields(product, request, category);
        return DtoMapper.toWholesaleProductDto(wholesaleProductRepository.save(product), true);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        WholesaleProduct product = wholesaleProductRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not found"));
        wholesaleProductRepository.delete(product);
    }

    private Category resolveWholesaleCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        if (category.getChannel() != ChannelType.WHOLESALE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selected category does not belong to Wholesale channel.");
        }
        return category;
    }

    private void applyFields(WholesaleProduct product, WholesaleProductRequest request, Category category) {
        product.setCategory(category);
        product.setSku(request.getSku().trim());
        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setBulkUnit(request.getBulkUnit().trim());
        product.setWholesalePrice(request.getWholesalePrice());
        product.setMinOrderQuantity(request.getMinOrderQuantity());
        product.setBulkDiscountThreshold(request.getBulkDiscountThreshold() != null ? request.getBulkDiscountThreshold() : 20);
        product.setBulkDiscountPercent(request.getBulkDiscountPercent() != null ? request.getBulkDiscountPercent() : BigDecimal.ZERO);
        product.setStockQuantity(request.getStockQuantity());
        product.setLowStockThreshold(request.getLowStockThreshold() != null ? request.getLowStockThreshold() : 10);
        product.setImageUrl(request.getImageUrl());
        product.setFeatured(Boolean.TRUE.equals(request.getFeatured()));
        product.setActive(request.getActive() == null || request.getActive());
    }
}
