package com.springproject.expense_and_bussiness_manager.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Data
@Entity
@Table(name = "otp")
public class Otp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;

    private String otp;

    private String purpose; //register forget password

    private LocalDateTime expiresAt;

    private int failed_attempt_count;

    private LocalDateTime createdAt;

    private boolean used;


}
