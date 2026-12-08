package com.shop.platform.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final RateLimitService rateLimitService;
    private final ObjectMapper objectMapper;
    private final long windowSeconds;
    private final int loginMaxRequests;
    private final int registrationMaxRequests;
    private final int forgotPasswordMaxRequests;
    private final boolean trustForwardHeaders;

    public RateLimitFilter(RateLimitService rateLimitService,
                           ObjectMapper objectMapper,
                           @Value("${app.rate-limit.window-seconds}") long windowSeconds,
                           @Value("${app.rate-limit.login.max-requests}") int loginMaxRequests,
                           @Value("${app.rate-limit.registration.max-requests}") int registrationMaxRequests,
                           @Value("${app.rate-limit.forgot-password.max-requests}") int forgotPasswordMaxRequests,
                           @Value("${app.rate-limit.trust-forward-headers:false}") boolean trustForwardHeaders) {
        this.rateLimitService = rateLimitService;
        this.objectMapper = objectMapper;
        this.windowSeconds = windowSeconds;
        this.loginMaxRequests = loginMaxRequests;
        this.registrationMaxRequests = registrationMaxRequests;
        this.forgotPasswordMaxRequests = forgotPasswordMaxRequests;
        this.trustForwardHeaders = trustForwardHeaders;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        LimitRule rule = resolveRule(request);
        if (rule == null) {
            filterChain.doFilter(request, response);
            return;
        }

        RateLimitService.RateLimitResult result = rateLimitService.increment(
                rule.key(), resolveClientIp(request), rule.maxRequests(), windowSeconds
        );
        if (result.allowed()) {
            filterChain.doFilter(request, response);
            return;
        }

        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setHeader("Retry-After", String.valueOf(result.retryAfterSeconds()));
        objectMapper.writeValue(response.getWriter(), Map.of(
                "timestamp", Instant.now().toString(),
                "status", HttpStatus.TOO_MANY_REQUESTS.value(),
                "error", "Too Many Requests",
                "message", "Rate limit exceeded. Please try again later.",
                "retryAfterSeconds", result.retryAfterSeconds()
        ));
    }

    private LimitRule resolveRule(HttpServletRequest request) {
        if (!HttpMethod.POST.matches(request.getMethod())) {
            return null;
        }
        return switch (request.getRequestURI()) {
            case "/api/auth/login" -> new LimitRule("login", loginMaxRequests);
            case "/api/auth/register" -> new LimitRule("registration", registrationMaxRequests);
            case "/api/auth/forgot-password" -> new LimitRule("forgot-password", forgotPasswordMaxRequests);
            default -> null;
        };
    }

    private String resolveClientIp(HttpServletRequest request) {
        if (trustForwardHeaders) {
            String forwardedFor = request.getHeader("X-Forwarded-For");
            if (forwardedFor != null && !forwardedFor.isBlank()) {
                return forwardedFor.split(",", 2)[0].trim();
            }
        }
        return request.getRemoteAddr();
    }

    private record LimitRule(String key, int maxRequests) {
    }
}
