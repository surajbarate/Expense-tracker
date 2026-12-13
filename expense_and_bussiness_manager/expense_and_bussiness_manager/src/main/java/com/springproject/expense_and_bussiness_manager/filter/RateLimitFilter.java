package com.springproject.expense_and_bussiness_manager.filter;

import com.springproject.expense_and_bussiness_manager.service.RateLimiterService;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final RateLimiterService rateLimiterService;

    public RateLimitFilter(RateLimiterService rateLimiterService) {
        this.rateLimiterService = rateLimiterService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
    throws ServletException, IOException {

        String path = request.getRequestURI();
        String method = request.getMethod();

        int limit;
        Duration refillPeriod = Duration.ofMinutes(1);

        if (!"POST".equalsIgnoreCase(method)) {
            filterChain.doFilter(request, response);
            return;
        }

        if (path.equals("/auth/login")) {
            limit = 5;
        }


        else if (path.equals("/auth/refresh")) {
            limit = 5;
        }


        else if (path.equals("/auth/logout")) {
            limit = 5;
        }

        else if (path.equals("/auth/register/request-otp")) {
            limit = 3;
        }

        else if (path.equals("/auth/register/verify-otp")) {
            limit = 3;
        }

        else if (path.equals("/auth/password/forgot")) {
            limit = 3;
        }

        else if (path.equals("/auth/password/reset")) {
            limit = 3;
        }
        // Other APIs are not rate limited
        else {
            filterChain.doFilter(request, response);
            return;
        }

        String clientIp = request.getRemoteAddr();

        String bucketKey = path + ":" + clientIp;

        Bucket bucket = rateLimiterService.resolveBucket(
                bucketKey,
                limit,
                refillPeriod
        );

        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {

            response.setHeader(
                    "X-Rate-Limit-Remaining",
                    String.valueOf(probe.getRemainingTokens())
            );

            filterChain.doFilter(request, response);

        } else {
            long retryAfter = Math.max(
                    1,
                    (probe.getNanosToWaitForRefill()
                            + 999_999_999L) / 1_000_000_000L
            );
            response.setStatus(429);
            response.setContentType("application/json");
            response.setHeader("Retry-After",
                    String.valueOf(retryAfter));

            response.getWriter().write(
                    "{\"status\":429,"
                            + "\"message\":\"Too many requests. Please try again later.\"}"
            );
        }
    }
}
