package com.shop.platform.controller;

import com.shop.platform.dto.AdminDtos.AdminSetupStatusDto;
import com.shop.platform.dto.AdminDtos.CreateAdminRequest;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.service.AdminSetupService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/admin-setup")
public class AdminSetupController {

    private final AdminSetupService adminSetupService;

    public AdminSetupController(AdminSetupService adminSetupService) {
        this.adminSetupService = adminSetupService;
    }

    @GetMapping("/status")
    public ResponseEntity<AdminSetupStatusDto> getStatus() {
        return ResponseEntity.ok(adminSetupService.getStatus());
    }

    @PostMapping("/initialize")
    public ResponseEntity<UserSummaryDto> initializeFirstAdmin(
            @RequestHeader("X-Admin-Bootstrap-Token") String bootstrapToken,
            @Valid @RequestBody CreateAdminRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminSetupService.initializeFirstAdmin(request, bootstrapToken));
    }
}
