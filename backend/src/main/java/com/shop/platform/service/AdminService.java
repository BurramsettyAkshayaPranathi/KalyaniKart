package com.shop.platform.service;

import com.shop.platform.dto.AdminDtos.*;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;

import java.util.List;

public interface AdminService {
    DashboardStatsDto getDashboardStats();
    List<LowStockItemDto> getLowStockItems();
    void updateProductStock(StockUpdateRequest request);
    List<UserSummaryDto> getAllUsers();
    UserSummaryDto createAdminUser(CreateAdminRequest request);
    List<UserSummaryDto> getWholesaleUsers();
    UserSummaryDto updateWholesaleApproval(Long userId, WholesaleApprovalRequest request);
}
