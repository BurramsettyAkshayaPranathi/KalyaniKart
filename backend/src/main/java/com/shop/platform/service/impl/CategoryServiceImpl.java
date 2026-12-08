package com.shop.platform.service.impl;

import com.shop.platform.dto.CatalogDtos.CategoryDto;
import com.shop.platform.dto.CatalogDtos.CategoryRequest;
import com.shop.platform.entity.Category;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.CategoryRepository;
import com.shop.platform.service.CategoryService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public List<CategoryDto> getPublicCategories(ChannelType channel) {
        List<Category> categories = channel != null
                ? categoryRepository.findByChannelAndActiveTrueOrderByNameAsc(channel)
                : categoryRepository.findAllByOrderByChannelAscNameAsc().stream()
                        .filter(c -> Boolean.TRUE.equals(c.getActive()))
                        .toList();
        return categories.stream().map(DtoMapper::toCategoryDto).toList();
    }

    @Override
    public List<CategoryDto> getAllCategories(ChannelType channel) {
        List<Category> categories = channel != null
                ? categoryRepository.findByChannelOrderByNameAsc(channel)
                : categoryRepository.findAllByOrderByChannelAscNameAsc();
        return categories.stream().map(DtoMapper::toCategoryDto).toList();
    }

    @Override
    @Transactional
    public CategoryDto createCategory(CategoryRequest request) {
        String slug = buildSlug(request.getSlug(), request.getName(), request.getChannel());
        if (categoryRepository.existsBySlug(slug)) {
            throw new ApiException(HttpStatus.CONFLICT, "Category slug already exists: " + slug);
        }
        Category c = new Category();
        c.setName(request.getName().trim());
        c.setSlug(slug);
        c.setChannel(request.getChannel());
        c.setDescription(request.getDescription());
        c.setImageUrl(request.getImageUrl());
        c.setActive(request.getActive() == null || request.getActive());
        return DtoMapper.toCategoryDto(categoryRepository.save(c));
    }

    @Override
    @Transactional
    public CategoryDto updateCategory(Long id, CategoryRequest request) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        String slug = buildSlug(request.getSlug(), request.getName(), request.getChannel());
        categoryRepository.findBySlug(slug).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "Category slug already exists: " + slug);
            }
        });
        c.setName(request.getName().trim());
        c.setSlug(slug);
        c.setChannel(request.getChannel());
        c.setDescription(request.getDescription());
        c.setImageUrl(request.getImageUrl());
        if (request.getActive() != null) {
            c.setActive(request.getActive());
        }
        return DtoMapper.toCategoryDto(categoryRepository.save(c));
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        categoryRepository.delete(c);
    }

    private String buildSlug(String explicitSlug, String name, ChannelType channel) {
        String raw = (explicitSlug != null && !explicitSlug.isBlank())
                ? explicitSlug
                : channel.name().toLowerCase(Locale.ROOT) + "-" + name;
        return raw.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
    }
}
