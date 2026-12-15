package com.springproject.expense_and_bussiness_manager.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class ExpenseResponseDTO {
    private Long id;
    private String title;
    private BigDecimal amount;
    private CategoryResponseDTO category;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDate expenseDate;
}
