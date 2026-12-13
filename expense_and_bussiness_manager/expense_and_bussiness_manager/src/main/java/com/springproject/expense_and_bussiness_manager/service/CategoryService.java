package com.springproject.expense_and_bussiness_manager.service;

import com.springproject.expense_and_bussiness_manager.entity.Category;
import com.springproject.expense_and_bussiness_manager.entity.User;
import com.springproject.expense_and_bussiness_manager.repository.CategoryRepository;
import com.springproject.expense_and_bussiness_manager.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {
    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    public Category CreateCategory(Category category,String email){
        User user=userRepository.findByEmail(email)
                .orElseThrow(()->new RuntimeException("user not found"));

        if(categoryRepository.existsByCategoryNameAndUser(category.getCategoryName(),user)){
            throw new RuntimeException("Category Already exist");
        }

        //Important: User comes from JWT, not request body
        category.setUser(user);

        return categoryRepository.save(category);
    }

    public List<Category> getAllCategory(String email) {
        User user=userRepository.findByEmail(email)
                .orElseThrow(()->new RuntimeException("user not found"));

        return categoryRepository.findByUser(user);
    }


    public Category getOneCategory(Long id, String email) {
        User user=userRepository.findByEmail(email)
                .orElseThrow(()->new RuntimeException("user not found"));

        return categoryRepository.findByIdAndUser(id,user)
                .orElseThrow(()->new RuntimeException("category not found"));
    }

    public Category editcategory(Long id,Category category, String email) {
        User user=userRepository.findByEmail(email)
                .orElseThrow(()->new RuntimeException("user not found"));

        Category existingCategory=categoryRepository.findByIdAndUser(id,user)
                .orElseThrow(()->new RuntimeException("category not found"));

        existingCategory.setCategoryName(category.getCategoryName());

        return categoryRepository.save(existingCategory);
    }

    public String deleteCategory(Long id,String email){
        User user=userRepository.findByEmail(email)
                .orElseThrow(()->new RuntimeException("user not found"));

        Category category=categoryRepository.findByIdAndUser(id,user)
                .orElseThrow(()->new RuntimeException("category not found"));

        categoryRepository.delete(category);

        return "category deleted successfully..";
    }
}
