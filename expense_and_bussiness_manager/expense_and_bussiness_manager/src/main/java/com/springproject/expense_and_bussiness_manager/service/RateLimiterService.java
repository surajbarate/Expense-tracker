package com.springproject.expense_and_bussiness_manager.service;

import io.github.bucket4j.Bucket;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Service
public class RateLimiterService {

    private final ConcurrentMap<String, Bucket> buckets=new ConcurrentHashMap<>();

    public Bucket resolveBucket(String key,int capacity, Duration refillPeriod){
        return buckets.computeIfAbsent(key, k ->
                Bucket.builder()
                        .addLimit(limit -> limit
                                .capacity(capacity)
                                .refillGreedy(capacity, refillPeriod))
                        .build()
        );
    }

}
