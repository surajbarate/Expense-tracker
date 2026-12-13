package com.springproject.expense_and_bussiness_manager.repository;

import com.springproject.expense_and_bussiness_manager.entity.Otp;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface OtpRepository extends JpaRepository<Otp,Long> {
    Optional<Otp> findTopByEmailAndPurposeAndUsedFalseOrderByCreatedAtDesc(
            String email,
            String purpose
    );

    @Modifying
    @Transactional
    @Query("""
        update Otp o
        set o.used = true
        where o.email = :email
          and o.purpose = :purpose
          and o.used = false
    """)
    int invalidateUnusedOtps(
            @Param("email") String email,
            @Param("purpose") String purpose
    );
}
