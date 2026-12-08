package com.shop.platform.dto;

import com.shop.platform.entity.ChannelType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class CatalogDtos {

    public static class CategoryRequest {
        @NotBlank(message = "Category name is required")
        private String name;
        private String slug;
        @NotNull(message = "Channel is required")
        private ChannelType channel;
        private String description;
        private String imageUrl;
        private Boolean active = true;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public ChannelType getChannel() { return channel; }
        public void setChannel(ChannelType channel) { this.channel = channel; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class CategoryDto {
        private Long id;
        private String name;
        private String slug;
        private ChannelType channel;
        private String description;
        private String imageUrl;
        private Boolean active;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public ChannelType getChannel() { return channel; }
        public void setChannel(ChannelType channel) { this.channel = channel; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class RetailProductRequest {
        @NotNull(message = "Category is required")
        private Long categoryId;
        @NotBlank(message = "SKU is required")
        private String sku;
        @NotBlank(message = "Product name is required")
        private String name;
        private String description;
        @NotBlank(message = "Unit label is required")
        private String unitLabel;
        @NotNull(message = "MRP is required")
        @DecimalMin(value = "0.01", message = "MRP must be positive")
        private BigDecimal mrp;
        @NotNull(message = "Retail price is required")
        @DecimalMin(value = "0.01", message = "Retail price must be positive")
        private BigDecimal retailPrice;
        private String offerLabel;
        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock cannot be negative")
        private Integer stockQuantity;
        private Integer lowStockThreshold = 15;
        private String imageUrl;
        private Boolean featured = false;
        private Boolean active = true;

        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getUnitLabel() { return unitLabel; }
        public void setUnitLabel(String unitLabel) { this.unitLabel = unitLabel; }
        public BigDecimal getMrp() { return mrp; }
        public void setMrp(BigDecimal mrp) { this.mrp = mrp; }
        public BigDecimal getRetailPrice() { return retailPrice; }
        public void setRetailPrice(BigDecimal retailPrice) { this.retailPrice = retailPrice; }
        public String getOfferLabel() { return offerLabel; }
        public void setOfferLabel(String offerLabel) { this.offerLabel = offerLabel; }
        public Integer getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getFeatured() { return featured; }
        public void setFeatured(Boolean featured) { this.featured = featured; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class RetailProductDto {
        private Long id;
        private Long categoryId;
        private String categoryName;
        private String sku;
        private String name;
        private String description;
        private String unitLabel;
        private BigDecimal mrp;
        private BigDecimal retailPrice;
        private String offerLabel;
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private Boolean lowStock;
        private Boolean inStock;
        private String imageUrl;
        private Boolean featured;
        private Boolean active;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getUnitLabel() { return unitLabel; }
        public void setUnitLabel(String unitLabel) { this.unitLabel = unitLabel; }
        public BigDecimal getMrp() { return mrp; }
        public void setMrp(BigDecimal mrp) { this.mrp = mrp; }
        public BigDecimal getRetailPrice() { return retailPrice; }
        public void setRetailPrice(BigDecimal retailPrice) { this.retailPrice = retailPrice; }
        public String getOfferLabel() { return offerLabel; }
        public void setOfferLabel(String offerLabel) { this.offerLabel = offerLabel; }
        public Integer getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
        public Boolean getLowStock() { return lowStock; }
        public void setLowStock(Boolean lowStock) { this.lowStock = lowStock; }
        public Boolean getInStock() { return inStock; }
        public void setInStock(Boolean inStock) { this.inStock = inStock; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getFeatured() { return featured; }
        public void setFeatured(Boolean featured) { this.featured = featured; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class WholesaleProductRequest {
        @NotNull(message = "Category is required")
        private Long categoryId;
        @NotBlank(message = "SKU is required")
        private String sku;
        @NotBlank(message = "Product name is required")
        private String name;
        private String description;
        @NotBlank(message = "Bulk unit is required")
        private String bulkUnit;
        @NotNull(message = "Wholesale price is required")
        @DecimalMin(value = "0.01", message = "Wholesale price must be positive")
        private BigDecimal wholesalePrice;
        @NotNull(message = "Minimum order quantity is required")
        @Min(value = 1, message = "Minimum order quantity must be at least 1")
        private Integer minOrderQuantity;
        private Integer bulkDiscountThreshold = 20;
        private BigDecimal bulkDiscountPercent = BigDecimal.ZERO;
        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock cannot be negative")
        private Integer stockQuantity;
        private Integer lowStockThreshold = 10;
        private String imageUrl;
        private Boolean featured = false;
        private Boolean active = true;

        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getBulkUnit() { return bulkUnit; }
        public void setBulkUnit(String bulkUnit) { this.bulkUnit = bulkUnit; }
        public BigDecimal getWholesalePrice() { return wholesalePrice; }
        public void setWholesalePrice(BigDecimal wholesalePrice) { this.wholesalePrice = wholesalePrice; }
        public Integer getMinOrderQuantity() { return minOrderQuantity; }
        public void setMinOrderQuantity(Integer minOrderQuantity) { this.minOrderQuantity = minOrderQuantity; }
        public Integer getBulkDiscountThreshold() { return bulkDiscountThreshold; }
        public void setBulkDiscountThreshold(Integer bulkDiscountThreshold) { this.bulkDiscountThreshold = bulkDiscountThreshold; }
        public BigDecimal getBulkDiscountPercent() { return bulkDiscountPercent; }
        public void setBulkDiscountPercent(BigDecimal bulkDiscountPercent) { this.bulkDiscountPercent = bulkDiscountPercent; }
        public Integer getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getFeatured() { return featured; }
        public void setFeatured(Boolean featured) { this.featured = featured; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }

    public static class WholesaleProductDto {
        private Long id;
        private Long categoryId;
        private String categoryName;
        private String sku;
        private String name;
        private String description;
        private String bulkUnit;
        private BigDecimal wholesalePrice;
        private Boolean priceVisible = true;
        private Integer minOrderQuantity;
        private Integer bulkDiscountThreshold;
        private BigDecimal bulkDiscountPercent;
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private Boolean lowStock;
        private Boolean inStock;
        private String imageUrl;
        private Boolean featured;
        private Boolean active;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getBulkUnit() { return bulkUnit; }
        public void setBulkUnit(String bulkUnit) { this.bulkUnit = bulkUnit; }
        public BigDecimal getWholesalePrice() { return wholesalePrice; }
        public void setWholesalePrice(BigDecimal wholesalePrice) { this.wholesalePrice = wholesalePrice; }
        public Boolean getPriceVisible() { return priceVisible; }
        public void setPriceVisible(Boolean priceVisible) { this.priceVisible = priceVisible; }
        public Integer getMinOrderQuantity() { return minOrderQuantity; }
        public void setMinOrderQuantity(Integer minOrderQuantity) { this.minOrderQuantity = minOrderQuantity; }
        public Integer getBulkDiscountThreshold() { return bulkDiscountThreshold; }
        public void setBulkDiscountThreshold(Integer bulkDiscountThreshold) { this.bulkDiscountThreshold = bulkDiscountThreshold; }
        public BigDecimal getBulkDiscountPercent() { return bulkDiscountPercent; }
        public void setBulkDiscountPercent(BigDecimal bulkDiscountPercent) { this.bulkDiscountPercent = bulkDiscountPercent; }
        public Integer getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
        public Boolean getLowStock() { return lowStock; }
        public void setLowStock(Boolean lowStock) { this.lowStock = lowStock; }
        public Boolean getInStock() { return inStock; }
        public void setInStock(Boolean inStock) { this.inStock = inStock; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Boolean getFeatured() { return featured; }
        public void setFeatured(Boolean featured) { this.featured = featured; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
    }
}
