import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchGoogleLoginTokens } from "../service/authService";

function OAuth2Callback() {
    const navigate = useNavigate();
    const started = useRef(false);
    const [message, setMessage] = useState("Signing you in with Google...");

    useEffect(() => {
        // Prevent React Strict Mode from consuming the one-time token twice.
        if (started.current) return;
        started.current = true;

        const finishGoogleLogin = async () => {
            try {
                const tokens = await fetchGoogleLoginTokens();

                if (!tokens?.accessToken || !tokens?.refreshToken) {
                    throw new Error("The server did not return login tokens.");
                }

                sessionStorage.setItem("accessToken", tokens.accessToken);
                sessionStorage.setItem("refreshToken", tokens.refreshToken);

                toast.success("Login successful.");
                navigate("/dashboard", { replace: true });
            } catch (error) {
                setMessage("Google sign-in failed. Please try again.");
                toast.error("Google sign-in failed. Please try again.");
                navigate("/login", { replace: true });
            }
        };

        finishGoogleLogin();
    }, [navigate]);

    return (
        <main className="auth-page">
            <p>{message}</p>
        </main>
    );
}

export default OAuth2Callback;