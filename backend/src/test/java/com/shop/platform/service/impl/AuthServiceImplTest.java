package com.shop.platform.service.impl;

import com.shop.platform.dto.AuthDtos.RegisterRequest;
import com.shop.platform.entity.Role;
import com.shop.platform.exception.ApiException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertThrows;

class AuthServiceImplTest {

    @Test
    void publicRegistrationRejectsAdminRole() {
        AuthServiceImpl authService = new AuthServiceImpl(null, null, null, null, null, null);

        RegisterRequest request = new RegisterRequest();
        request.setEmail("new-admin@example.com");
        request.setFullName("New Admin");
        request.setPassword("x".repeat(12));
        request.setAccountType(Role.ADMIN);

        assertThrows(ApiException.class, () -> authService.register(request));
    }
}
