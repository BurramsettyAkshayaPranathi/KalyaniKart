package com.shop.platform.service;

import com.shop.platform.dto.AuthDtos.*;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void requestPasswordReset(ForgotPasswordRequest request);
    ResetTokenResponse verifyPasswordResetOtp(VerifyOtpRequest request);
    void resetPassword(ResetPasswordRequest request);
    UserSummaryDto getCurrentUser(Long userId);
}
