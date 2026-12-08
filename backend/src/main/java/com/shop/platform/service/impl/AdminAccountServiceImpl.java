package com.shop.platform.service.impl;

import com.shop.platform.dto.AdminDtos.CreateAdminRequest;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.entity.Role;
import com.shop.platform.entity.User;
import com.shop.platform.entity.WholesaleApprovalStatus;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.UserRepository;
import com.shop.platform.service.AdminAccountService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AdminAccountServiceImpl implements AdminAccountService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminAccountServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public UserSummaryDto createAdmin(CreateAdminRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(Role.ADMIN);
        user.setWholesaleApprovalStatus(WholesaleApprovalStatus.NOT_APPLICABLE);
        user.setActive(true);
        return DtoMapper.toUserSummary(userRepository.save(user));
    }
}
