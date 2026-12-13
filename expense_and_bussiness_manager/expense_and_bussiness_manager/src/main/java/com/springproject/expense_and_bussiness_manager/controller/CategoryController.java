package com.springproject.expense_and_bussiness_manager.controller;

import com.springproject.expense_and_bussiness_manager.entity.Category;
import com.springproject.expense_and_bussiness_manager.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/expense_category")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @PostMapping
    public Category createCategory(@RequestBody Category category, Authentication authentication){
        String email=authentication.getName();

        return categoryService.CreateCategory(category,email);
    }

    @GetMapping
    public List<Category> GetCategories(Authentication authentication){
        String email=authentication.getName();

        return categoryService.getAllCategory(email);
    }

    @GetMapping("/{id}")
    public Category GetOneCategory(@PathVariable Long id,  Authentication authentication){
        String email=authentication.getName();

        return categoryService.getOneCategory(id,email);
    }

    @PutMapping("/{id}")
    public Category EditCategory(@PathVariable Long id,@RequestBody Category category, Authentication authentication){
        String email=authentication.getName();

        return categoryService.editcategory(id,category,email);
    }

    @DeleteMapping("/{id}")
    public String deleteCategory(@PathVariable Long id,  Authentication authentication){
        String email=authentication.getName();

        return categoryService.deleteCategory(id,email);
    }

}
