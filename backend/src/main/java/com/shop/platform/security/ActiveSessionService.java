package com.shop.platform.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.Base64;

@Service
public class ActiveSessionService {

    private final StringRedisTemplate redisTemplate;
    private final Duration sessionTtl;

    public ActiveSessionService(StringRedisTemplate redisTemplate,
                                @Value("${app.jwt.expiration-ms}") long jwtExpirationMs) {
        this.redisTemplate = redisTemplate;
        this.sessionTtl = Duration.ofMillis(jwtExpirationMs);
    }

    public void activate(Long userId, String token) {
        redisTemplate.opsForValue().set(sessionKey(userId), hashToken(token), sessionTtl);
    }

    public boolean isActive(Long userId, String token) {
        String activeTokenHash = redisTemplate.opsForValue().get(sessionKey(userId));
        return activeTokenHash != null && MessageDigest.isEqual(
                activeTokenHash.getBytes(StandardCharsets.UTF_8),
                hashToken(token).getBytes(StandardCharsets.UTF_8)
        );
    }

    public void invalidate(Long userId, String token) {
        String activeTokenHash = redisTemplate.opsForValue().get(sessionKey(userId));
        if (activeTokenHash != null && MessageDigest.isEqual(
                activeTokenHash.getBytes(StandardCharsets.UTF_8),
                hashToken(token).getBytes(StandardCharsets.UTF_8)
        )) {
            redisTemplate.delete(sessionKey(userId));
        }
    }

    public void invalidateUser(Long userId) {
        redisTemplate.delete(sessionKey(userId));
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

    private String sessionKey(Long userId) {
        return "active-session:" + userId;
    }
}
