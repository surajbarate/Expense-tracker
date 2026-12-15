package com.springproject.expense_and_bussiness_manager.service;

import com.springproject.expense_and_bussiness_manager.dto.CategoryResponseDTO;
import com.springproject.expense_and_bussiness_manager.dto.ExpenseResponseDTO;
import com.springproject.expense_and_bussiness_manager.entity.Category;
import com.springproject.expense_and_bussiness_manager.entity.Expense;
import com.springproject.expense_and_bussiness_manager.entity.User;
import com.springproject.expense_and_bussiness_manager.repository.CategoryRepository;
import com.springproject.expense_and_bussiness_manager.repository.ExpenseRepository;
import com.springproject.expense_and_bussiness_manager.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExpenseService {
        @Autowired
        private UserRepository userRepository;

        @Autowired
        private CategoryRepository categoryRepository;

        @Autowired
        private ExpenseRepository expenseRepository;

        public Expense CreateExpense(Expense expense, String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("user not found"));

                if (expense.getCategory() == null || expense.getCategory().getId() == null) {
                        throw new RuntimeException("category not found");
                }

                Long categoryId = expense.getCategory().getId();

                Category category = categoryRepository.findByIdAndUser(categoryId, user)
                                .orElseThrow(() -> new RuntimeException("category not found"));

                expense.setUser(user);

                expense.setCategory(category);

                if (expense.getExpenseDate() == null) {
                        expense.setExpenseDate(LocalDate.now());
                }

                return expenseRepository.save(expense);
        }

        public Page<ExpenseResponseDTO> getAllExpenses(String email, Pageable pageable) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("user not found"));

                return expenseRepository.findByUser(user,pageable).map(this::convertToDTO);
        }

        public Expense updateExpense(Long id, Expense expense, String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                Expense existingExpense = expenseRepository.findByIdAndUser(id, user)
                                .orElseThrow(() -> new RuntimeException("expense not found"));

                existingExpense.setTitle(expense.getTitle());

                existingExpense.setAmount(expense.getAmount());

                existingExpense.setNotes(expense.getNotes());

                if (expense.getExpenseDate() != null) {
                        existingExpense.setExpenseDate(expense.getExpenseDate());
                }

                if (expense.getCategory() != null && expense.getCategory().getId() != null) {
                        Long categoryId = expense.getCategory().getId();

                        Category category = categoryRepository.findByIdAndUser(categoryId, user)
                                        .orElseThrow(() -> new RuntimeException("Category not found"));

                        existingExpense.setUser(user);
                }
                existingExpense.setUser(user);

                return expenseRepository.save(existingExpense);
        }

        public String deleteExpense(Long id, String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("user not found"));

                Expense expense = expenseRepository.findByIdAndUser(id, user)
                                .orElseThrow(() -> new RuntimeException("expense not found"));

                expenseRepository.delete(expense);

                return "expense deleted successfully..";
        }

        private ExpenseResponseDTO convertToDTO(Expense expense) {

                CategoryResponseDTO categoryDTO = null;

                if (expense.getCategory() != null) {
                        categoryDTO = new CategoryResponseDTO(
                                expense.getCategory().getId(),
                                expense.getCategory().getCategoryName()
                        );
                }

                return new ExpenseResponseDTO(
                        expense.getId(),
                        expense.getTitle(),
                        expense.getAmount(),
                        categoryDTO,
                        expense.getNotes(),
                        expense.getCreatedAt(),
                        expense.getExpenseDate()
                );
        }
}
