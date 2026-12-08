package com.shop.platform.service;

import com.shop.platform.dto.AdminDtos.AdminSetupStatusDto;
import com.shop.platform.dto.AdminDtos.CreateAdminRequest;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.entity.AdminSetupState;
import com.shop.platform.entity.Role;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.AdminSetupStateRepository;
import com.shop.platform.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
public class AdminSetupService {

    private static final int SETUP_STATE_ID = 1;
    private static final int MINIMUM_TOKEN_LENGTH = 32;

    private final AdminSetupStateRepository setupStateRepository;
    private final UserRepository userRepository;
    private final AdminAccountService adminAccountService;
    private final String bootstrapToken;

    public AdminSetupService(
            AdminSetupStateRepository setupStateRepository,
            UserRepository userRepository,
            AdminAccountService adminAccountService,
            @Value("${app.admin.bootstrap-token:}") String bootstrapToken) {
        this.setupStateRepository = setupStateRepository;
        this.userRepository = userRepository;
        this.adminAccountService = adminAccountService;
        this.bootstrapToken = bootstrapToken;
    }

    @Transactional
    public AdminSetupStatusDto getStatus() {
        setupStateRepository.ensureBootstrapRow();
        boolean configured = isBootstrapTokenConfigured();
        boolean initialized = userRepository.existsByRole(Role.ADMIN)
                || setupStateRepository.findById(SETUP_STATE_ID)
                .map(AdminSetupState::isCompleted)
                .orElse(false);
        boolean available = configured && !initialized;
        return new AdminSetupStatusDto(configured, initialized, available);
    }

    @Transactional
    public UserSummaryDto initializeFirstAdmin(CreateAdminRequest request, String submittedToken) {
        if (!isBootstrapTokenConfigured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "First-admin setup is not configured.");
        }
        if (submittedToken == null || !MessageDigest.isEqual(
                bootstrapToken.getBytes(StandardCharsets.UTF_8),
                submittedToken.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Invalid administrator setup token.");
        }

        setupStateRepository.ensureBootstrapRow();
        AdminSetupState setupState = setupStateRepository.findByIdForUpdate(SETUP_STATE_ID)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.SERVICE_UNAVAILABLE,
                        "Administrator setup state is unavailable."));

        if (setupState.isCompleted() || userRepository.existsByRole(Role.ADMIN)) {
            setupState.setCompleted(true);
            setupStateRepository.save(setupState);
            throw new ApiException(HttpStatus.CONFLICT, "First-admin setup has already been completed.");
        }

        UserSummaryDto admin = adminAccountService.createAdmin(request);
        setupState.setCompleted(true);
        setupStateRepository.save(setupState);
        return admin;
    }

    private boolean isBootstrapTokenConfigured() {
        return bootstrapToken != null && bootstrapToken.length() >= MINIMUM_TOKEN_LENGTH;
    }
}
