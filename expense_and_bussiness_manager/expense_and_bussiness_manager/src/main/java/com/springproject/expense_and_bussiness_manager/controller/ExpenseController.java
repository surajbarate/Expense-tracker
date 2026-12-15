package com.springproject.expense_and_bussiness_manager.controller;

import com.springproject.expense_and_bussiness_manager.dto.ExpenseResponseDTO;
import com.springproject.expense_and_bussiness_manager.entity.Expense;
import com.springproject.expense_and_bussiness_manager.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @PostMapping("/create")
    public Expense addExpense(@RequestBody Expense expense, Authentication authentication){
        String email= authentication.getName();

        return expenseService.CreateExpense(expense,email);
    }

    @GetMapping
    public Page<ExpenseResponseDTO> getAllExpense(Authentication authentication,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "10") int size){

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Invalid pagination parameters");
        }

        String email=authentication.getName();

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by("id").descending()
        );

        return expenseService.getAllExpenses(email,pageable);
    }

    @PutMapping("/update/{id}")
    public Expense updateExpense(@PathVariable Long id,@RequestBody Expense expense,Authentication authentication){
        String email= authentication.getName();

        return expenseService.updateExpense(id,expense,email);
    }

    @DeleteMapping("/{id}")
    public String deleteExpense(@PathVariable Long id,Authentication authentication){
        String email= authentication.getName();

        return expenseService.deleteExpense(id,email);
    }
}
