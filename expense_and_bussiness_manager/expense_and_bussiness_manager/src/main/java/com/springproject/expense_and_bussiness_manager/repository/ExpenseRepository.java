package com.springproject.expense_and_bussiness_manager.repository;

import com.springproject.expense_and_bussiness_manager.entity.Category;
import com.springproject.expense_and_bussiness_manager.entity.Expense;
import com.springproject.expense_and_bussiness_manager.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense,Long> {

    List<Expense> findByUser(User user);

    Optional<Expense> findByIdAndUser(Long id, User user);

    Page<Expense> findByUser(User user, Pageable pageable);
}
