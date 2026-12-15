import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from "react-toastify";
import { login } from "../service/authService"
import { getErrorMessage } from "../utils/errorMessage";
import { startGoogleLogin } from "../service/authService";

function Login() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await login(email, password);
            sessionStorage.setItem("accessToken", response.accessToken);
            sessionStorage.setItem("refreshToken", response.refreshToken);
            toast.success("Login successful.");
            navigate("/dashboard");
        }
        catch (error) {
            toast.error(getErrorMessage(error, "Invalid email or password."));
        }
    }
    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="auth-brand">Expense Manager</p>
                <h1>Welcome back</h1>
                <p className="auth-subtitle">Sign in to manage your expenses.</p>

                <form className="auth-form" onSubmit={handleLogin}>

                    <label htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">
                        Login
                    </button>
                </form>

                <button
                    type="button"
                    className="link-button"
                    onClick={() => navigate("/forgot-password")}
                >
                    Forgot password?
                </button>

                <p className="auth-switch">
                    Don't have an account?
                    <button
                        type="button"
                        className="link-button"
                        onClick={() =>
                            navigate("/register")
                        }
                    >
                        Register
                    </button>
                </p>

                <button type="button" onClick={startGoogleLogin}>
                    Continue with Google
                </button>


            </section>
        </main>
    );
};

export default Login;
