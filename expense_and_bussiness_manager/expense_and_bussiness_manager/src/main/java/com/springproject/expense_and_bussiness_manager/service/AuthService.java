package com.springproject.expense_and_bussiness_manager.service;

import com.springproject.expense_and_bussiness_manager.entity.Otp;
import com.springproject.expense_and_bussiness_manager.entity.RefreshToken;
import com.springproject.expense_and_bussiness_manager.entity.User;
import com.springproject.expense_and_bussiness_manager.repository.OtpRepository;
import com.springproject.expense_and_bussiness_manager.repository.RefreshTokenRepository;
import com.springproject.expense_and_bussiness_manager.repository.UserRepository;
import com.springproject.expense_and_bussiness_manager.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class AuthService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private OtpRepository otpRepository;

    @Autowired
    private EmailSenderService emailSenderService;

    private final SecureRandom secureRandom = new SecureRandom();

    public User register(User user) {
        if(userRepository.findByEmail(user.getEmail()).isPresent()){
            throw new RuntimeException("Email already exist");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);

    }

    public void requestRegisterOtp(String email) {
        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        String normalizedEmail = email.trim().toLowerCase(java.util.Locale.ROOT);

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        otpRepository.invalidateUnusedOtps(normalizedEmail, "REGISTER");

        //generate six digit code
        String otp="%06d".formatted(secureRandom.nextInt(1_000_000));

        Otp challenge=new Otp();
        challenge.setEmail(normalizedEmail);
        challenge.setOtp(passwordEncoder.encode(otp));
        challenge.setPurpose("REGISTER");
        challenge.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        challenge.setFailed_attempt_count(0);
        challenge.setUsed(false);
        challenge.setCreatedAt(LocalDateTime.now());

        otpRepository.save(challenge);
        emailSenderService.sendOtp(normalizedEmail, otp);

    }

    public Map<String,String> login(User user) {

        User existingUser = userRepository.findByEmail(user.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));


        if(!passwordEncoder.matches(user.getPassword(), existingUser.getPassword())){
            throw new RuntimeException("Wrong password");
        }

//        String accessToken=jwtUtil.generateToken(existingUser.getEmail());
//
//        String refreshTokenValue=jwtUtil.generateRefreshToken();
//
//        RefreshToken refreshToken=new RefreshToken();
//
//        refreshToken.setToken(refreshTokenValue);
//        refreshToken.setUser(existingUser);
//
//        // Refresh token valid for 5 hours
//        refreshToken.setExpiresAt(
//                LocalDateTime.now().plusHours(5)
//        );
//
//        refreshToken.setRevoked(false);
//
//        // Save refresh token
//        refreshTokenRepository.save(refreshToken);
//
//        Map<String,String> response=new HashMap<>();
//
//        response.put("accessToken",accessToken);
//        response.put("refreshToken",refreshTokenValue);
//
//        return response;
        //this complete part is replace with new generateLoginTokens() method
        return generateLoginTokens(existingUser);
    }

    // REFRESH ACCESS TOKEN
    public String refreshAccessToken(String refreshTokenValue) {

        // 1. Find refresh token in database
        RefreshToken refreshToken =
                refreshTokenRepository
                        .findByToken(refreshTokenValue)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invalid refresh token"
                                )
                        );


        // 2. Check if token is revoked
        if (refreshToken.isRevoked()) {

            throw new RuntimeException(
                    "Refresh token has been revoked"
            );
        }


        // 3. Check expiration
        if (refreshToken.getExpiresAt()
                .isBefore(LocalDateTime.now())) {

            throw new RuntimeException(
                    "Refresh token has expired"
            );
        }


        // 4. Get user
        User user = refreshToken.getUser();


        // 5. Generate new access token
        return jwtUtil.generateToken(
                user.getEmail()
        );
    }

    public String logout(String refreshTokenValue) {

        // Find refresh token in database
        RefreshToken refreshToken = refreshTokenRepository
                .findByToken(refreshTokenValue)
                .orElseThrow(() ->
                        new RuntimeException("Invalid refresh token")
                );

        // Revoke the token
        refreshToken.setRevoked(true);

        // Save updated token
        refreshTokenRepository.save(refreshToken);

        return "Logout successful";
    }

    public User verifyRegisterOtp(String email, String otp, String name, String password) {
        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()
                || name == null || name.isBlank()
                || password == null || password.isBlank()) {
            throw new RuntimeException("Email, OTP, name, and password are required");
        }

        String normalizedEmail = email.trim().toLowerCase(java.util.Locale.ROOT);

        Otp challenge=otpRepository.findTopByEmailAndPurposeAndUsedFalseOrderByCreatedAtDesc(normalizedEmail,"REGISTER")
                .orElseThrow(()->new RuntimeException("OTP not found"));

        if (challenge.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP has expired");
        }

        if (challenge.getFailed_attempt_count() >= 5) {
            throw new RuntimeException("Too many incorrect attempts");
        }

        if(!passwordEncoder.matches(otp,challenge.getOtp())){
            challenge.setFailed_attempt_count(challenge.getFailed_attempt_count()+1);
            otpRepository.save(challenge);
            throw new RuntimeException("Invalid OTP");
        }

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        challenge.setUsed(true);
        otpRepository.save(challenge);

        User user = new User();
        user.setName(name);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(password));

        return userRepository.save(user);
    }

    public void requestPasswordResetOtp(String email){
        if(email==null ||email.isBlank()){
            throw new RuntimeException("Email is required..");
        }
        String normalizedEmail=email.trim().toLowerCase(Locale.ROOT);

        //If a user clicks "Resend OTP" multiple times, invalidating older codes guarantees only the most recent code works.
        otpRepository.invalidateUnusedOtps(normalizedEmail,"RESET_PASSWORD");

        if (userRepository.findByEmail(normalizedEmail).isEmpty()) {
            return;
        }

        String otp = "%06d".formatted(secureRandom.nextInt(1_000_000));

        Otp challenge = new Otp();
        challenge.setEmail(normalizedEmail);
        challenge.setOtp(passwordEncoder.encode(otp));
        challenge.setPurpose("RESET_PASSWORD");
        challenge.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        challenge.setFailed_attempt_count(0);
        challenge.setUsed(false);
        challenge.setCreatedAt(LocalDateTime.now());

        otpRepository.save(challenge);
        emailSenderService.sendOtp(normalizedEmail, otp);
    }
    public void resetPassword(String email, String otp, String newPassword) {
        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()
                || newPassword == null || newPassword.isBlank()) {
            throw new RuntimeException("Email, code, and new password are required");
        }

        String normalizedEmail = email.trim().toLowerCase(java.util.Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("Invalid or expired code"));

        Otp challenge = otpRepository
                .findTopByEmailAndPurposeAndUsedFalseOrderByCreatedAtDesc(
                        normalizedEmail, "RESET_PASSWORD")
                .orElseThrow(() -> new RuntimeException("Invalid or expired code"));

        if (challenge.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Invalid or expired code");
        }

        if (challenge.getFailed_attempt_count() >= 5) {
            throw new RuntimeException("Too many incorrect attempts");
        }

        if (!passwordEncoder.matches(otp, challenge.getOtp())) {
            challenge.setFailed_attempt_count(challenge.getFailed_attempt_count() + 1);
            otpRepository.save(challenge);
            throw new RuntimeException("Invalid or expired code");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // A successful code must not be reusable.
        challenge.setUsed(true);
        otpRepository.save(challenge);


    }

    @Transactional
    public Map<String, String> loginWithGoogle(String email, String name, String googleSub) {

        email = email.trim().toLowerCase(Locale.ROOT);

        // 1. Check whether this Google account is already linked
        User user = userRepository.findByGoogleSub(googleSub)
                .orElse(null);

        if (user != null) {

            if (!user.getEmail().equalsIgnoreCase(email)) {
                throw new RuntimeException("Google account mismatch");
            }

        } else {

            // 2. Check whether a local account already exists
            user = userRepository.findByEmail(email).orElse(null);

            if (user != null) {

                // Reject linking if another Google account is already linked
                if (user.getGoogleSub() != null) {
                    throw new RuntimeException(
                            "Another Google account is already linked"
                    );
                }

                // Link Google to existing account
                user.setGoogleSub(googleSub);

            } else {

                // 3. Register a new Google user
                user = new User();
                user.setName(name);
                user.setEmail(email);
                user.setGoogleSub(googleSub);
                user.setPassword(null);
            }

            user = userRepository.save(user);
        }

        // 4. Generate existing application tokens
        return generateLoginTokens(user);
    }

    private Map<String, String> generateLoginTokens(User user) {

        String accessToken = jwtUtil.generateToken(user.getEmail());

        String refreshTokenValue = jwtUtil.generateRefreshToken();

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setToken(refreshTokenValue);
        refreshToken.setUser(user);
        refreshToken.setExpiresAt(
                LocalDateTime.now().plusHours(2)
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        Map<String, String> response = new HashMap<>();

        response.put("accessToken", accessToken);
        response.put("refreshToken", refreshTokenValue);

        return response;
    }
}
