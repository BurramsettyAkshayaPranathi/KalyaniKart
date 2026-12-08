package com.shop.platform.repository;

import com.shop.platform.entity.Category;
import com.shop.platform.entity.ChannelType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByChannelAndActiveTrueOrderByNameAsc(ChannelType channel);
    List<Category> findByChannelOrderByNameAsc(ChannelType channel);
    List<Category> findAllByOrderByChannelAscNameAsc();
    Optional<Category> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
