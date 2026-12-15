package com.springproject.expense_and_bussiness_manager.controller;

import com.springproject.expense_and_bussiness_manager.entity.User;
import com.springproject.expense_and_bussiness_manager.service.AuthService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody User user) {
        return authService.login(user);
    }

    @PostMapping("/refresh")
    public Map<String,String > refresh(@RequestBody Map<String, String> request) {

        String refreshToken = request.get("refreshToken");

        String newAccessToken= authService.refreshAccessToken(refreshToken);

        Map<String,String > response=new HashMap<>();
        response.put("accessToken",newAccessToken);
        return response;
    }

    @PostMapping("/logout")
    public String logout(@RequestBody Map<String, String> request) {

        String refreshToken = request.get("refreshToken");

        return authService.logout(refreshToken);
    }

    @PostMapping("/register/request-otp")
    public ResponseEntity<Map<String, String>> requestRegisterOtp(@RequestBody Map<String, String> request) {
        authService.requestRegisterOtp(request.get("email"));
        return ResponseEntity.ok(
                Map.of("message", "If the address can be registered, a verification code has been sent.")
        );
    }

    @PostMapping("/register/verify-otp")
    public ResponseEntity<Map<String, String>> verifyRegisterOtp(
            @RequestBody Map<String, String> request
    ) {
        authService.verifyRegisterOtp(
                request.get("email"),
                request.get("otp"),
                request.get("name"),
                request.get("password")
        );

        return ResponseEntity.ok(
                Map.of("message", "Email verified and account created.")
        );
    }

    @PostMapping("/password/forgot")
    public ResponseEntity<Map<String, String>> requestPasswordReset(
            @RequestBody Map<String, String> request
    ) {
        authService.requestPasswordResetOtp(request.get("email"));

        return ResponseEntity.ok(Map.of(
                "message", "If an account exists for that address, a reset code has been sent."
        ));
    }

    @PostMapping("/password/reset")
    public ResponseEntity<Map<String, String>> resetPassword(
            @RequestBody Map<String, String> request
    ) {
        authService.resetPassword(
                request.get("email"),
                request.get("otp"),
                request.get("newPassword")
        );

        return ResponseEntity.ok(Map.of("message", "Password has been reset."));
    }

    @GetMapping("/oauth2/tokens")
    public ResponseEntity<Map<String, String>> getOAuth2Tokens(HttpSession session) {
        @SuppressWarnings("unchecked")
        Map<String, String> tokens =
                (Map<String, String>) session.getAttribute("OAUTH2_LOGIN_TOKENS");

        if (tokens == null) {
            return ResponseEntity.status(401).build();
        }

        session.removeAttribute("OAUTH2_LOGIN_TOKENS");

        return ResponseEntity.ok()
                .header("Cache-Control", "no-store")
                .body(tokens);
    }
}
