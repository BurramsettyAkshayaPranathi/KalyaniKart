package com.shop.platform.service;

import com.shop.platform.dto.CatalogDtos.CategoryDto;
import com.shop.platform.dto.CatalogDtos.CategoryRequest;
import com.shop.platform.entity.ChannelType;

import java.util.List;

public interface CategoryService {
    List<CategoryDto> getPublicCategories(ChannelType channel);
    List<CategoryDto> getAllCategories(ChannelType channel);
    CategoryDto createCategory(CategoryRequest request);
    CategoryDto updateCategory(Long id, CategoryRequest request);
    void deleteCategory(Long id);
}
