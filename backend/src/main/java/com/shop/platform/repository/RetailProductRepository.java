package com.shop.platform.repository;

import com.shop.platform.entity.RetailProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RetailProductRepository extends JpaRepository<RetailProduct, Long> {
    Optional<RetailProduct> findBySku(String sku);
    boolean existsBySku(String sku);
    List<RetailProduct> findByActiveTrueOrderByFeaturedDescNameAsc();
    List<RetailProduct> findByCategoryIdAndActiveTrueOrderByNameAsc(Long categoryId);
    List<RetailProduct> findAllByOrderByUpdatedAtDesc();

    @Query("SELECT p FROM RetailProduct p WHERE p.active = true AND (" +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.category.name) LIKE LOWER(CONCAT('%', :q, '%'))) " +
           "ORDER BY p.featured DESC, p.name ASC")
    List<RetailProduct> searchActive(@Param("q") String q);

    @Query("SELECT p FROM RetailProduct p WHERE p.active = true AND p.stockQuantity <= p.lowStockThreshold ORDER BY p.stockQuantity ASC")
    List<RetailProduct> findLowStockProducts();
}
