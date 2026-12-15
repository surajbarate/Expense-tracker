package com.springproject.expense_and_bussiness_manager.repository;

import com.springproject.expense_and_bussiness_manager.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User,Long> {
    Optional<User> findByEmail(String email);

    Optional<User> findByGoogleSub(String googleSub);
}
