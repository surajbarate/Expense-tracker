
package com.springproject.expense_and_bussiness_manager.handler;

import com.springproject.expense_and_bussiness_manager.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

@Component
public class CustomOAuth2SuccessHandler
        extends SimpleUrlAuthenticationSuccessHandler {

    private final AuthService authService;

    @Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    public CustomOAuth2SuccessHandler(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {

        // 1. Get authenticated Google user
        if (!(authentication.getPrincipal() instanceof OidcUser googleUser)) {
            throw new ServletException("Invalid Google authentication");
        }

        // 2. Extract verified Google information
        String email = googleUser.getAttribute("email");
        String name = googleUser.getAttribute("name");
        String googleSub = googleUser.getSubject();

        Boolean emailVerified = googleUser.getAttribute("email_verified");

        if (email == null || email.isBlank()
                || !Boolean.TRUE.equals(emailVerified)
                || googleSub == null || googleSub.isBlank()) {
            response.sendError(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Google email verification failed"
            );
            return;
        }

        // 3. Call existing Google login service
        Map<String, String> tokens =
                authService.loginWithGoogle(email, name, googleSub);

        // 4. Temporarily store tokens in the server-side session.
        // We will retrieve them through a protected one-time endpoint.
        request.getSession(true).setAttribute(
                "OAUTH2_LOGIN_TOKENS",
                tokens
        );

        // 5. Redirect to React frontend
        response.sendRedirect(frontendUrl + "/oauth2/callback");
    }
}
