import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { requestRegisterOtp, verifyRegisterOtp } from "../service/authService";
import { getErrorMessage } from "../utils/errorMessage";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);

    const navigate = useNavigate();

    const handleRequestOtp = async (e) => {
        e.preventDefault();

        try {
            await requestRegisterOtp(email);
            setOtpSent(true);
            toast.success("Verification code sent to your email.");
        } catch (error) {
            toast.error(getErrorMessage(error, "Could not send verification code."));
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();

        try {
            await verifyRegisterOtp({ email, otp, name, password });
            toast.success("Account created successfully.");
            navigate("/login");
        } catch (error) {
            toast.error(getErrorMessage(error, "OTP verification failed."));
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="auth-brand">Expense Manager</p>
                <h1>{otpSent ? "Verify your email" : "Create your account"}</h1>
                <p className="auth-subtitle">
                    {otpSent
                        ? `Enter the verification code sent to ${email}.`
                        : "Start organizing your expenses today."}
                </p>

                <form className="auth-form" onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp}>
                    {!otpSent ? (
                        <>
                            <label htmlFor="register-name">Name</label>
                            <input
                                id="register-name"
                                type="text"
                                placeholder="Your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />

                            <label htmlFor="register-email">Email</label>
                            <input
                                id="register-email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <label htmlFor="register-password">Password</label>
                            <input
                                id="register-password"
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <button type="submit">Register</button>
                        </>
                    ) : (
                        <>
                            <label htmlFor="register-otp">Verification code</label>
                            <input
                                id="register-otp"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                placeholder="Enter the 6-digit code"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength={6}
                                required
                            />
                            <button type="submit">Verify code and create account</button>
                        </>
                    )}
                </form>

                <button
                    type="button"
                    className="link-button"
                    onClick={() => navigate("/login")}
                >
                    Already have an account? Sign in
                </button>
            </section>
        </main>
    );
}

export default Register;
