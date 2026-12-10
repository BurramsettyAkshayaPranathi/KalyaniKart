package com.shop.platform.service;

import com.shop.platform.entity.User;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.UserRepository;
import com.shop.platform.security.ActiveSessionService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.Base64;
import java.util.Optional;

@Service
public class PasswordResetService {

    private static final Duration OTP_TTL = Duration.ofMinutes(5);
    private static final Duration RESET_TOKEN_TTL = Duration.ofMinutes(10);
    private static final int MAX_OTP_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final StringRedisTemplate redisTemplate;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final String mailFrom;
    private final String smtpPassword;
    private final ActiveSessionService activeSessionService;
    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(UserRepository userRepository,
                                StringRedisTemplate redisTemplate,
                                PasswordEncoder passwordEncoder,
                                JavaMailSender mailSender,
                                @Value("${app.mail.from}") String mailFrom,
                                @Value("${spring.mail.password}") String smtpPassword,
                                ActiveSessionService activeSessionService) {
        this.userRepository = userRepository;
        this.redisTemplate = redisTemplate;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.mailFrom = mailFrom;
        this.smtpPassword = smtpPassword;
        this.activeSessionService = activeSessionService;
    }

    public void requestOtp(String email) {
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isEmpty()) {
            return;
        }

        ensureMailConfigured();
        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        redisTemplate.opsForValue().set(otpKey(email), passwordEncoder.encode(otp), OTP_TTL);
        redisTemplate.delete(otpAttemptsKey(email));
        invalidateActiveToken(email);
        sendOtpEmail(email, otp);
    }

    public String verifyOtp(String email, String otp) {
        String storedOtpHash = redisTemplate.opsForValue().get(otpKey(email));
        if (storedOtpHash == null) {
            throw invalidOtp();
        }

        String storedAttempts = redisTemplate.opsForValue().get(otpAttemptsKey(email));
        long attempts = storedAttempts == null ? 0L : Long.parseLong(storedAttempts);
        if (attempts >= MAX_OTP_ATTEMPTS) {
            redisTemplate.delete(otpKey(email));
            redisTemplate.delete(otpAttemptsKey(email));
            throw invalidOtp();
        }

        if (!passwordEncoder.matches(otp, storedOtpHash)) {
            Long failedAttempts = redisTemplate.opsForValue().increment(otpAttemptsKey(email));
            if (failedAttempts != null && failedAttempts == 1L) {
                redisTemplate.expire(otpAttemptsKey(email), OTP_TTL);
            }
            if (failedAttempts != null && failedAttempts >= MAX_OTP_ATTEMPTS) {
                redisTemplate.delete(otpKey(email));
                redisTemplate.delete(otpAttemptsKey(email));
            }
            throw invalidOtp();
        }

        redisTemplate.delete(otpKey(email));
        redisTemplate.delete(otpAttemptsKey(email));
        invalidateActiveToken(email);

        String resetToken = generateResetToken();
        String tokenHash = hashToken(resetToken);
        redisTemplate.opsForValue().set(resetTokenKey(tokenHash), email, RESET_TOKEN_TTL);
        redisTemplate.opsForValue().set(activeTokenKey(email), tokenHash, RESET_TOKEN_TTL);
        return resetToken;
    }

    public void resetPassword(String resetToken, String newPassword) {
        String tokenHash = hashToken(resetToken);
        String email = redisTemplate.opsForValue().getAndDelete(resetTokenKey(tokenHash));
        if (email == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset token is invalid or has expired.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Reset token is invalid or has expired."));
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        activeSessionService.invalidateUser(user.getId());

        String activeTokenHash = redisTemplate.opsForValue().get(activeTokenKey(email));
        if (tokenHash.equals(activeTokenHash)) {
            redisTemplate.delete(activeTokenKey(email));
        }
    }

    private void sendOtpEmail(String email, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(email);
        message.setSubject("Kalyani Kart password reset OTP");
        message.setText("Your Kalyani Kart password reset OTP is " + otp
                + ". It expires in 5 minutes. Do not share this OTP with anyone.");
        mailSender.send(message);
    }

    private void ensureMailConfigured() {
        if (mailFrom == null || mailFrom.isBlank() || !mailFrom.contains("@")
                || smtpPassword == null || smtpPassword.isBlank()) {
            throw new ApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Password reset email is not configured. Set SMTP_USERNAME and SMTP_APP_PASSWORD."
            );
        }
    }

    private void invalidateActiveToken(String email) {
        String activeTokenHash = redisTemplate.opsForValue().get(activeTokenKey(email));
        if (activeTokenHash != null) {
            redisTemplate.delete(resetTokenKey(activeTokenHash));
            redisTemplate.delete(activeTokenKey(email));
        }
    }

    private ApiException invalidOtp() {
        return new ApiException(HttpStatus.BAD_REQUEST, "OTP is invalid or has expired.");
    }

    private String generateResetToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            return Base64.getUrlEncoder().withoutPadding().encodeToString(
                    MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))
            );
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is unavailable", ex);
        }
    }

    private String otpKey(String email) { return "password-reset:otp:" + email; }
    private String otpAttemptsKey(String email) { return "password-reset:otp-attempts:" + email; }
    private String activeTokenKey(String email) { return "password-reset:active-token:" + email; }
    private String resetTokenKey(String tokenHash) { return "password-reset:token:" + tokenHash; }
}
