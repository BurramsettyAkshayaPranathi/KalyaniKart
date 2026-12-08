package com.shop.platform.repository;

import com.shop.platform.entity.WholesaleProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface WholesaleProductRepository extends JpaRepository<WholesaleProduct, Long> {
    Optional<WholesaleProduct> findBySku(String sku);
    boolean existsBySku(String sku);
    List<WholesaleProduct> findByActiveTrueOrderByFeaturedDescNameAsc();
    List<WholesaleProduct> findByCategoryIdAndActiveTrueOrderByNameAsc(Long categoryId);
    List<WholesaleProduct> findAllByOrderByUpdatedAtDesc();

    @Query("SELECT p FROM WholesaleProduct p WHERE p.active = true AND (" +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.category.name) LIKE LOWER(CONCAT('%', :q, '%'))) " +
           "ORDER BY p.featured DESC, p.name ASC")
    List<WholesaleProduct> searchActive(@Param("q") String q);

    @Query("SELECT p FROM WholesaleProduct p WHERE p.active = true AND p.stockQuantity <= p.lowStockThreshold ORDER BY p.stockQuantity ASC")
    List<WholesaleProduct> findLowStockProducts();
}
