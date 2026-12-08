package com.shop.platform.security;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RateLimitService {

    private static final DefaultRedisScript<List> INCREMENT_WITH_EXPIRY = new DefaultRedisScript<>("""
            local count = redis.call('INCR', KEYS[1])
            if count == 1 then
                redis.call('EXPIRE', KEYS[1], ARGV[1])
            end
            return {count, redis.call('TTL', KEYS[1])}
            """, List.class);

    private final StringRedisTemplate redisTemplate;

    public RateLimitService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public RateLimitResult increment(String rule, String clientIp, int maxRequests, long windowSeconds) {
        List<?> result = redisTemplate.execute(
                INCREMENT_WITH_EXPIRY,
                List.of("rate-limit:" + rule + ":" + clientIp),
                String.valueOf(windowSeconds)
        );

        long requestCount = result != null && !result.isEmpty() ? ((Number) result.get(0)).longValue() : 1L;
        long retryAfterSeconds = result != null && result.size() > 1
                ? ((Number) result.get(1)).longValue()
                : windowSeconds;
        return new RateLimitResult(requestCount <= maxRequests, Math.max(1, retryAfterSeconds));
    }

    public record RateLimitResult(boolean allowed, long retryAfterSeconds) {
    }
}
