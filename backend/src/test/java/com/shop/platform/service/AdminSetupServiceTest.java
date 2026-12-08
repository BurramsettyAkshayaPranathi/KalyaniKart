package com.shop.platform.service;

import com.shop.platform.dto.AdminDtos.CreateAdminRequest;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.entity.AdminSetupState;
import com.shop.platform.entity.Role;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.AdminSetupStateRepository;
import com.shop.platform.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AdminSetupServiceTest {

    private static final String BOOTSTRAP_TOKEN = "test-bootstrap-token-at-least-32-characters";

    private AdminSetupStateRepository setupStateRepository;
    private UserRepository userRepository;
    private AdminAccountService adminAccountService;
    private AdminSetupService service;

    @BeforeEach
    void setUp() {
        setupStateRepository = mock(AdminSetupStateRepository.class);
        userRepository = mock(UserRepository.class);
        adminAccountService = mock(AdminAccountService.class);
        service = new AdminSetupService(
                setupStateRepository,
                userRepository,
                adminAccountService,
                BOOTSTRAP_TOKEN);
    }

    @Test
    void reportsSetupAvailableOnlyWhenConfiguredAndNotInitialized() {
        when(userRepository.existsByRole(Role.ADMIN)).thenReturn(false);
        when(setupStateRepository.existsById(1)).thenReturn(true);
        when(setupStateRepository.findById(1)).thenReturn(Optional.of(new AdminSetupState(1, false)));

        var status = service.getStatus();

        assertTrue(status.isConfigured());
        assertFalse(status.isInitialized());
        assertTrue(status.isAvailable());
    }

    @Test
    void createsFirstAdminAndMarksBootstrapComplete() {
        AdminSetupState state = new AdminSetupState(1, false);
        CreateAdminRequest request = new CreateAdminRequest();
        UserSummaryDto created = new UserSummaryDto();
        created.setRole(Role.ADMIN);
        when(setupStateRepository.findByIdForUpdate(1)).thenReturn(Optional.of(state));
        when(userRepository.existsByRole(Role.ADMIN)).thenReturn(false);
        when(adminAccountService.createAdmin(request)).thenReturn(created);

        UserSummaryDto result = service.initializeFirstAdmin(request, BOOTSTRAP_TOKEN);

        assertEquals(Role.ADMIN, result.getRole());
        assertTrue(state.isCompleted());
        verify(setupStateRepository).save(state);
    }

    @Test
    void rejectsRepeatedBootstrap() {
        CreateAdminRequest request = new CreateAdminRequest();
        when(setupStateRepository.findByIdForUpdate(1))
                .thenReturn(Optional.of(new AdminSetupState(1, true)));

        assertThrows(ApiException.class, () -> service.initializeFirstAdmin(request, BOOTSTRAP_TOKEN));

        verify(adminAccountService, never()).createAdmin(any());
    }

    @Test
    void rejectsIncorrectBootstrapTokenBeforeAccessingSetupState() {
        assertThrows(ApiException.class, () ->
                service.initializeFirstAdmin(new CreateAdminRequest(), "incorrect-token"));

        verifyNoInteractions(setupStateRepository, adminAccountService);
    }
}
