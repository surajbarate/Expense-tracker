package com.springproject.expense_and_bussiness_manager.repository;

import com.springproject.expense_and_bussiness_manager.entity.Category;
import com.springproject.expense_and_bussiness_manager.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category,Long> {
    List<Category> findByUser(User user);

    Optional<Category> findByIdAndUser(Long id, User user);

    boolean existsByCategoryNameAndUser(String categoryName, User user);
}
