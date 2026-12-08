package com.shop.platform.service;

import com.shop.platform.dto.AdminDtos.CreateAdminRequest;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;

public interface AdminAccountService {
    UserSummaryDto createAdmin(CreateAdminRequest request);
}
