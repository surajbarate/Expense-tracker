import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    requestPasswordResetOtp,
    resetPassword
} from "../service/authService";
import { toast } from "react-toastify";
import { getErrorMessage } from "../utils/errorMessage";

function ForgetPassword() {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const navigate = useNavigate();

    const handleRequestCode = async (event) => {
        event.preventDefault();

        try {
            const result = await requestPasswordResetOtp(email);
            setCodeSent(true);
            toast.success(result?.message || "Reset code sent to your email.");
        } catch (error) {
            toast.error(getErrorMessage(error, "Could not request a reset code. Please try again."));
        }
    };

    const handleResetPassword = async (event) => {
        event.preventDefault();

        try {
            const result = await resetPassword({ email, otp, newPassword });
            toast.success(result?.message || "Password reset successfully.");
            setTimeout(() => navigate("/login"), 1200);
        } catch (error) {
            toast.error(getErrorMessage(error, "Could not reset password."));
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="auth-brand">Expense Manager</p>
                <h1>{codeSent ? "Choose a new password" : "Forgot password?"}</h1>
                <p className="auth-subtitle">
                    {codeSent
                        ? "Enter the code sent to your email and your new password."
                        : "Enter your account email to request a reset code."}
                </p>

                {!codeSent ? (
                    <form className="auth-form" onSubmit={handleRequestCode}>
                        <label htmlFor="reset-email">Email</label>
                        <input
                            id="reset-email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                        <button type="submit">Send reset code</button>
                    </form>
                ) : (
                    <form className="auth-form" onSubmit={handleResetPassword}>
                        <label htmlFor="reset-otp">Reset code</label>
                        <input
                            id="reset-otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={otp}
                            onChange={(event) => setOtp(event.target.value)}
                            required
                        />

                        <label htmlFor="new-password">New password</label>
                        <input
                            id="new-password"
                            type="password"
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
                            minLength={5}
                            required
                        />

                        <button type="submit">Reset password</button>
                    </form>
                )}

                <button
                    type="button"
                    className="link-button"
                    onClick={() => navigate("/login")}
                >
                    Back to sign in
                </button>
            </section>
        </main>
    );
}

export default ForgetPassword;