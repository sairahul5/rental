import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("admin@omnistock.com");
  const [password, setPassword] = useState("Admin@123");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const toggleMode = () => {
    const nextMode = !isRegister;
    setIsRegister(nextMode);
    setErrorMsg("");
    if (nextMode) {
      setFullName("");
      setEmail("");
      setPassword("");
    } else {
      setEmail("admin@omnistock.com");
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

      showToast(
        isRegister
          ? `Account created! Welcome, ${data.user?.fullName || "User"}!`
          : `Welcome back, ${data.user?.fullName || "Admin"}!`,
        "success"
      );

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
              Default Admin Credentials: <br />
              <strong>admin@omnistock.com</strong> / <strong>Admin@123</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
