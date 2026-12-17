package com.shop.platform.service.impl;

import com.shop.platform.dto.AuthDtos.*;
import com.shop.platform.entity.Role;
import com.shop.platform.entity.User;
import com.shop.platform.entity.WholesaleApprovalStatus;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.UserRepository;
import com.shop.platform.security.JwtService;
import com.shop.platform.security.ActiveSessionService;
import com.shop.platform.service.AuthService;
import com.shop.platform.service.PasswordResetService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PasswordResetService passwordResetService;
    private final ActiveSessionService activeSessionService;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService,
                           AuthenticationManager authenticationManager,
                           PasswordResetService passwordResetService,
                           ActiveSessionService activeSessionService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.passwordResetService = passwordResetService;
        this.activeSessionService = activeSessionService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getAccountType() == Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin accounts can only be created through administrator setup.");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        Role requestedRole = request.getAccountType() == Role.WHOLESALE_BUYER
                ? Role.WHOLESALE_BUYER
                : Role.CUSTOMER;

        if (requestedRole == Role.WHOLESALE_BUYER &&
                (request.getBusinessName() == null || request.getBusinessName().isBlank())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Business name is required for wholesale registration.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setRole(requestedRole);
        user.setActive(true);

        if (requestedRole == Role.WHOLESALE_BUYER) {
            user.setWholesaleApprovalStatus(WholesaleApprovalStatus.PENDING);
            user.setBusinessName(request.getBusinessName().trim());
            user.setGstNumber(request.getGstNumber());
            user.setBusinessAddress(request.getBusinessAddress() != null && !request.getBusinessAddress().isBlank()
                    ? request.getBusinessAddress() : request.getAddress());
        } else {
            user.setWholesaleApprovalStatus(WholesaleApprovalStatus.NOT_APPLICABLE);
        }

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        activeSessionService.activate(saved.getId(), token);
        return new AuthResponse(token, DtoMapper.toUserSummary(saved));
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.UNAUTHORIZED,
                        "No account is registered with this email address. Please register first."
                ));
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
            );
        } catch (BadCredentialsException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account is currently disabled.");
        }

        String token = jwtService.generateToken(user);
        activeSessionService.activate(user.getId(), token);
        return new AuthResponse(token, DtoMapper.toUserSummary(user));
    }

    @Override
    public void requestPasswordReset(ForgotPasswordRequest request) {
        passwordResetService.requestOtp(request.getEmail().trim().toLowerCase());
    }

    @Override
    public ResetTokenResponse verifyPasswordResetOtp(VerifyOtpRequest request) {
        String resetToken = passwordResetService.verifyOtp(
                request.getEmail().trim().toLowerCase(),
                request.getOtp().trim()
        );
        return new ResetTokenResponse(resetToken);
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        passwordResetService.resetPassword(request.getResetToken(), request.getNewPassword());
    }

    @Override
    public void logout(Long userId, String token) {
        activeSessionService.invalidate(userId, token);
    }

    @Override
    public UserSummaryDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        return DtoMapper.toUserSummary(user);
    }
}
