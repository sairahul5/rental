import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL, ADMIN_EMAIL } from "../services/api";
import "./Login.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function Login() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const googleBtnRef = useRef(null);

  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("Admin@123");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !window.google?.accounts?.id || !googleBtnRef.current) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async (response) => {
        setErrorMsg("");
        setIsLoading(true);
        try {
          const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ credential: response.credential }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.message || data.error || "Google login failed");
          }
          localStorage.setItem("auth_token", data.accessToken);
          localStorage.setItem("user", JSON.stringify(data.user));
          const isAllowedAdmin =
            String(data.user?.role || "").toUpperCase() === "ADMIN" &&
            String(data.user?.email || "").toLowerCase() === ADMIN_EMAIL;

          if (!isAllowedAdmin) {
            setErrorMsg(`No Access: Admin portal is restricted to ${ADMIN_EMAIL}.`);
            showToast("No Access: Admin privileges required", "error");
            return;
          }

          showToast(`Signed in with Google as ${data.user?.fullName || data.user?.email}!`, "success");
          navigate("/admin/dashboard");
        } catch (err) {
          setErrorMsg(err.message || "Google sign-in failed");
          showToast(err.message || "Google sign-in failed", "error");
        } finally {
          setIsLoading(false);
        }
      },
    });

    googleBtnRef.current.innerHTML = "";
    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: "outline",
      size: "large",
      width: 340,
      text: "continue_with",
    });
  }, [navigate, showToast]);

  const toggleMode = () => {
    const nextMode = !isRegister;
    setIsRegister(nextMode);
    setErrorMsg("");
    if (nextMode) {
      setFullName("");
      setEmail("");
      setPassword("");
    } else {
      setEmail(ADMIN_EMAIL);
      setPassword("Admin@123");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password || (isRegister && !fullName.trim())) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { fullName: fullName.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || "Authentication failed");
      }

      // Store JWT token and user details in localStorage (visible in Browser DevTools -> Application -> Local Storage)
      localStorage.setItem("auth_token", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      const isAllowedAdmin =
        String(data.user?.role || "").toUpperCase() === "ADMIN" &&
        String(data.user?.email || "").toLowerCase() === ADMIN_EMAIL;

      if (!isAllowedAdmin) {
        setErrorMsg(`No Access: Admin portal is restricted to ${ADMIN_EMAIL}.`);
        showToast("No Access: Admin privileges required", "error");
        return;
      }

      showToast(`Welcome back, ${data.user?.fullName || "Admin"}!`, "success");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Auth error:", err);
      setErrorMsg(err.message || "Authentication failed. Please try again.");
      showToast(err.message || "Authentication failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>{isRegister ? "Create Account" : "Welcome Back"}</h1>
          <p>
            {isRegister
              ? "Register a new OmniStock account."
              : "Sign in to your OmniStock account."}
          </p>
        </div>

        {errorMsg && (
          <div style={{
            padding: "10px 14px",
            marginBottom: "16px",
            backgroundColor: "#fee2e2",
            border: "1px solid #f87171",
            color: "#991b1b",
            borderRadius: "6px",
            fontSize: "14px"
          }}>
            {errorMsg}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="login-form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="login-form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login-form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder={isRegister ? "Minimum 8 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={isRegister ? 8 : undefined}
              required
            />
          </div>

          {!isRegister && (
            <div className="login-options">
              <label className="remember-me">
                <input type="checkbox" defaultChecked />
                Remember me
              </label>

              <a href="#forgot" onClick={(e) => e.preventDefault()}>Forgot password?</a>
            </div>
          )}

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading
              ? (isRegister ? "Creating account..." : "Signing in...")
              : (isRegister ? "Create Account" : "Login to Admin")}
          </button>
        </form>

        <div style={{ margin: "16px 0", textAlign: "center" }}>
          <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "10px" }}>OR</div>
          {GOOGLE_CLIENT_ID ? (
            <div ref={googleBtnRef} style={{ display: "flex", justifyContent: "center" }} />
          ) : (
            <button
              type="button"
              onClick={() => showToast("Set VITE_GOOGLE_CLIENT_ID in frontend/.env to enable Google Sign-In", "info")}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                backgroundColor: "#ffffff",
                color: "#111827",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              <span>Continue with Google</span>
            </button>
          )}
        </div>

        <div className="login-footer">
          <p style={{ marginBottom: "10px" }}>
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <a
              href="#toggle-auth"
              onClick={(e) => {
                e.preventDefault();
                toggleMode();
              }}
              style={{ fontWeight: 600 }}
            >
              {isRegister ? "Sign In" : "Create Account"}
            </a>
          </p>

          {!isRegister && (
            <p>
              Authorized Admin: <br />
              <strong>{ADMIN_EMAIL}</strong> / <strong>Admin@123</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
