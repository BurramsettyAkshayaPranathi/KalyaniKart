package com.shop.platform.dto;

import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.InquiryStatus;
import com.shop.platform.entity.InquiryType;
import com.shop.platform.entity.WholesaleApprovalStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public class AdminDtos {

    public static class CreateAdminRequest {
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name must be at most 120 characters")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        @Size(max = 160, message = "Email must be at most 160 characters")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 12, message = "Admin password must be at least 12 characters")
        private String password;

        @Size(max = 30, message = "Phone number must be at most 30 characters")
        private String phone;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }

    public static class AdminSetupStatusDto {
        private final boolean configured;
        private final boolean initialized;
        private final boolean available;

        public AdminSetupStatusDto(boolean configured, boolean initialized, boolean available) {
            this.configured = configured;
            this.initialized = initialized;
            this.available = available;
        }

        public boolean isConfigured() { return configured; }
        public boolean isInitialized() { return initialized; }
        public boolean isAvailable() { return available; }
    }

    public static class StockUpdateRequest {
        @NotNull(message = "Channel is required")
        private ChannelType channel;
        @NotNull(message = "Product ID is required")
        private Long productId;
        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock quantity cannot be negative")
        private Integer stockQuantity;
        private Integer lowStockThreshold;

        public ChannelType getChannel() { return channel; }
        public void setChannel(ChannelType channel) { this.channel = channel; }
        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }
        public Integer getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
    }

    public static class WholesaleApprovalRequest {
        @NotNull(message = "Approval status is required")
        private WholesaleApprovalStatus status;

        public WholesaleApprovalStatus getStatus() { return status; }
        public void setStatus(WholesaleApprovalStatus status) { this.status = status; }
    }

    public static class SalesBucketDto {
        private String label;
        private BigDecimal retailRevenue;
        private BigDecimal wholesaleRevenue;
        private BigDecimal totalRevenue;
        private Long orderCount;

        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public BigDecimal getRetailRevenue() { return retailRevenue; }
        public void setRetailRevenue(BigDecimal retailRevenue) { this.retailRevenue = retailRevenue; }
        public BigDecimal getWholesaleRevenue() { return wholesaleRevenue; }
        public void setWholesaleRevenue(BigDecimal wholesaleRevenue) { this.wholesaleRevenue = wholesaleRevenue; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public Long getOrderCount() { return orderCount; }
        public void setOrderCount(Long orderCount) { this.orderCount = orderCount; }
    }

    public static class LowStockItemDto {
        private ChannelType channel;
        private Long productId;
        private String sku;
        private String name;
        private String categoryName;
        private String unitLabel;
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private Integer unitsSoldLast30Days;

        public ChannelType getChannel() { return channel; }
        public void setChannel(ChannelType channel) { this.channel = channel; }
        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }
        public String getSku() { return sku; }
        public void setSku(String sku) { this.sku = sku; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getUnitLabel() { return unitLabel; }
        public void setUnitLabel(String unitLabel) { this.unitLabel = unitLabel; }
        public Integer getStockQuantity() { return stockQuantity; }
        public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
        public Integer getLowStockThreshold() { return lowStockThreshold; }
        public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
        public Integer getUnitsSoldLast30Days() { return unitsSoldLast30Days; }
        public void setUnitsSoldLast30Days(Integer unitsSoldLast30Days) { this.unitsSoldLast30Days = unitsSoldLast30Days; }
    }

    public static class DashboardStatsDto {
        private Long totalRetailProducts;
        private Long totalWholesaleProducts;
        private Long totalCustomers;
        private Long approvedWholesaleBuyers;
        private Long pendingWholesaleApprovals;
        private Long totalRetailOrders;
        private Long totalWholesaleOrders;
        private Long pendingOrders;
        private BigDecimal retailRevenue;
        private BigDecimal wholesaleRevenue;
        private BigDecimal totalRevenue;
        private Long lowStockCount;
        private List<SalesBucketDto> dailySales;
        private List<SalesBucketDto> weeklySales;
        private List<SalesBucketDto> monthlySales;
        private List<LowStockItemDto> lowStockItems;

        public Long getTotalRetailProducts() { return totalRetailProducts; }
        public void setTotalRetailProducts(Long totalRetailProducts) { this.totalRetailProducts = totalRetailProducts; }
        public Long getTotalWholesaleProducts() { return totalWholesaleProducts; }
        public void setTotalWholesaleProducts(Long totalWholesaleProducts) { this.totalWholesaleProducts = totalWholesaleProducts; }
        public Long getTotalCustomers() { return totalCustomers; }
        public void setTotalCustomers(Long totalCustomers) { this.totalCustomers = totalCustomers; }
        public Long getApprovedWholesaleBuyers() { return approvedWholesaleBuyers; }
        public void setApprovedWholesaleBuyers(Long approvedWholesaleBuyers) { this.approvedWholesaleBuyers = approvedWholesaleBuyers; }
        public Long getPendingWholesaleApprovals() { return pendingWholesaleApprovals; }
        public void setPendingWholesaleApprovals(Long pendingWholesaleApprovals) { this.pendingWholesaleApprovals = pendingWholesaleApprovals; }
        public Long getTotalRetailOrders() { return totalRetailOrders; }
        public void setTotalRetailOrders(Long totalRetailOrders) { this.totalRetailOrders = totalRetailOrders; }
        public Long getTotalWholesaleOrders() { return totalWholesaleOrders; }
        public void setTotalWholesaleOrders(Long totalWholesaleOrders) { this.totalWholesaleOrders = totalWholesaleOrders; }
        public Long getPendingOrders() { return pendingOrders; }
        public void setPendingOrders(Long pendingOrders) { this.pendingOrders = pendingOrders; }
        public BigDecimal getRetailRevenue() { return retailRevenue; }
        public void setRetailRevenue(BigDecimal retailRevenue) { this.retailRevenue = retailRevenue; }
        public BigDecimal getWholesaleRevenue() { return wholesaleRevenue; }
        public void setWholesaleRevenue(BigDecimal wholesaleRevenue) { this.wholesaleRevenue = wholesaleRevenue; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public Long getLowStockCount() { return lowStockCount; }
        public void setLowStockCount(Long lowStockCount) { this.lowStockCount = lowStockCount; }
        public List<SalesBucketDto> getDailySales() { return dailySales; }
        public void setDailySales(List<SalesBucketDto> dailySales) { this.dailySales = dailySales; }
        public List<SalesBucketDto> getWeeklySales() { return weeklySales; }
        public void setWeeklySales(List<SalesBucketDto> weeklySales) { this.weeklySales = weeklySales; }
        public List<SalesBucketDto> getMonthlySales() { return monthlySales; }
        public void setMonthlySales(List<SalesBucketDto> monthlySales) { this.monthlySales = monthlySales; }
        public List<LowStockItemDto> getLowStockItems() { return lowStockItems; }
        public void setLowStockItems(List<LowStockItemDto> lowStockItems) { this.lowStockItems = lowStockItems; }
    }

    public static class ContactInquiryRequest {
        @NotBlank(message = "Name is required")
        private String name;
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email")
        private String email;
        private String phone;
        private InquiryType inquiryType = InquiryType.GENERAL;
        @NotBlank(message = "Subject is required")
        private String subject;
        @NotBlank(message = "Message is required")
        private String message;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public InquiryType getInquiryType() { return inquiryType; }
        public void setInquiryType(InquiryType inquiryType) { this.inquiryType = inquiryType; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class ContactInquiryDto {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private InquiryType inquiryType;
        private String subject;
        private String message;
        private InquiryStatus status;
        private String createdAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public InquiryType getInquiryType() { return inquiryType; }
        public void setInquiryType(InquiryType inquiryType) { this.inquiryType = inquiryType; }
        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public InquiryStatus getStatus() { return status; }
        public void setStatus(InquiryStatus status) { this.status = status; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    }
}
