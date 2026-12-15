package com.springproject.expense_and_bussiness_manager.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CategoryResponseDTO {
    private Long id;
    private String categoryName;
}
