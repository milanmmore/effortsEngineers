"use client";
import React, { useState, useContext, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";
import API from "@/lib/axiosClient";

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const router = useRouter();

  // Login form state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStep, setForgotStep] = useState(1); // 1: enter email, 2: enter new password
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("expired") === "1") {
      setSessionExpiredNotice(true);
    }

    const tokenFromEmail = params.get("resetToken");
    if (!tokenFromEmail) return;
    setResetToken(tokenFromEmail);
    setForgotStep(2);
    setShowForgotModal(true);
    setForgotSuccess("");
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  useEffect(() => {
    if (!showForgotModal) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowForgotModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showForgotModal]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError("");
    try {
      const authenticatedUser = await login(identifier, password);
      const params = new URLSearchParams(window.location.search);
      const redirectUrl = params.get("redirect");
      if (
        redirectUrl &&
        redirectUrl.startsWith("/") &&
        !redirectUrl.startsWith("//") &&
        !redirectUrl.startsWith("/auth/")
      ) {
        router.push(redirectUrl);
      } else {
        router.push(authenticatedUser.role === "admin" ? "/admin/dashboard" : "/client/dashboard");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setLoginError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1: Request Password Reset
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");
    try {
      const res = await API.post("/auth/forgot-password", { email: forgotEmail });
      setForgotSuccess(res.data?.message || "If an account with that email exists, password reset instructions have been dispatched.");
    } catch (err) {
      setForgotError(err.response?.data?.message || err.message);
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 2: Set New Password
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setForgotError("");

    if (newPassword.length < 8) {
      setForgotError("Password must be at least 8 characters long.");
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setForgotError("Password must contain at least one uppercase letter (A-Z).");
      return;
    }
    if (!/[a-z]/.test(newPassword)) {
      setForgotError("Password must contain at least one lowercase letter (a-z).");
      return;
    }
    if (!/\d/.test(newPassword)) {
      setForgotError("Password must contain at least one number (0-9).");
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>_~`/\\[\]=+-]/.test(newPassword)) {
      setForgotError("Password must contain at least one special character (!@#$%^&*...).");
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match. Please re-enter.");
      return;
    }

    setForgotLoading(true);
    try {
      await API.post("/auth/reset-password", {
        token: resetToken,
        newPassword,
      });
      setForgotSuccess("Password has been reset successfully! You can now sign in.");
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotStep(1);
        setIdentifier(forgotEmail);
      }, 1500);
    } catch (err) {
      setForgotError(err.response?.data?.message || err.message);
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <main className="section-shell" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "65vh" }}>
      <div style={{ background: "white", width: "100%", maxWidth: "440px", padding: "40px", borderRadius: "16px", border: "1px solid var(--line)", boxShadow: "var(--shadow-lg)" }}>
        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <span className="eyebrow" style={{ color: "var(--primary)" }}>Portal Access</span>
          <h1 style={{ fontSize: "1.8rem", marginBottom: "6px" }}>Sign In to Portal</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", margin: 0 }}>
            Access your quotations, order tracking, and warranty records.
          </p>
        </div>

        {sessionExpiredNotice && !loginError && (
          <div role="status" style={{ background: "#fffbeb", border: "1px solid #fcd34d", color: "#92400e", padding: "12px 16px", borderRadius: "8px", marginBottom: "18px", fontSize: "0.88rem" }}>
            ⏰ Your session has expired. Please sign in again to continue.
          </div>
        )}

        {loginError && (
          <div role="alert" style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#991b1b", padding: "12px 16px", borderRadius: "8px", marginBottom: "18px", fontSize: "0.88rem" }}>
            ⚠️ {loginError}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} style={{ display: "grid", gap: "16px" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
            User ID or Email *
            <input
              type="text"
              required
              autoComplete="username"
              placeholder="Enter your user ID or email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              style={{ padding: "12px 14px", border: "1px solid var(--line)", borderRadius: "6px", fontSize: "0.92rem" }}
            />
          </label>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label htmlFor="login-password">Password *</label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(identifier.includes("@") ? identifier : "");
                  setForgotError("");
                  setForgotSuccess("");
                  setForgotStep(1);
                  setShowForgotModal(true);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--primary)",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  padding: "4px 2px",
                  textDecoration: "underline",
                }}
              >
                Forgot Password?
              </button>
            </div>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <input
                id="login-password"
                type={showLoginPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  padding: "12px 46px 12px 14px",
                  border: "1px solid var(--line)",
                  borderRadius: "6px",
                  fontSize: "0.92rem",
                  width: "100%",
                }}
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword(!showLoginPassword)}
                aria-label={showLoginPassword ? "Hide password" : "Show password"}
                aria-pressed={showLoginPassword}
                title={showLoginPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: "6px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  fontSize: "1.05rem",
                  minWidth: "36px",
                  minHeight: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span aria-hidden="true">{showLoginPassword ? "👁️" : "🙈"}</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
            style={{ padding: "12px", width: "100%", marginTop: "6px" }}
          >
            {isLoading ? "Signing in..." : "Sign In to Portal →"}
          </button>
        </form>

        <div style={{ marginTop: "25px", textAlign: "center", fontSize: "0.88rem", color: "var(--text-muted)", borderTop: "1px solid var(--line)", paddingTop: "18px" }}>
          Don&apos;t have an account yet?{" "}
          <Link href="/auth/register" style={{ color: "var(--primary)", fontWeight: 700 }}>
            Register here
          </Link>
        </div>

      </div>

      {/* Forgot Password Modal Dialog */}
      {showForgotModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            padding: "20px",
          }}
          onClick={() => setShowForgotModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-password-title"
            style={{
              background: "white",
              width: "100%",
              maxWidth: "420px",
              borderRadius: "16px",
              padding: "32px",
              boxShadow: "var(--shadow-xl)",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              aria-label="Close password reset dialog"
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                background: "none",
                border: "none",
                fontSize: "1.2rem",
                color: "var(--text-muted)",
                cursor: "pointer",
                minWidth: "36px",
                minHeight: "36px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span aria-hidden="true">✕</span>
            </button>

            <h2 id="forgot-password-title" style={{ fontSize: "1.35rem", marginBottom: "6px", color: "var(--navy)" }}>
              {forgotStep === 1 ? "Reset Your Password" : "Set New Password"}
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "18px" }}>
              {forgotStep === 1
                ? "Enter your registered email address to receive password reset instructions."
                : "Enter and confirm your new secure password."}
            </p>

            {forgotError && (
              <div role="alert" style={{ background: "#fef2f2", border: "1px solid #fca5a5", color: "#991b1b", padding: "10px 14px", borderRadius: "8px", marginBottom: "14px", fontSize: "0.84rem" }}>
                ⚠️ {forgotError}
              </div>
            )}

            {forgotSuccess && (
              <div role="status" style={{ background: "#f0fdf4", border: "1px solid #86efac", color: "#166534", padding: "10px 14px", borderRadius: "8px", marginBottom: "14px", fontSize: "0.84rem" }}>
                ✓ {forgotSuccess}
              </div>
            )}

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotSubmit} style={{ display: "grid", gap: "14px" }}>
                <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                  Registered Email Address *
                  <input
                    type="email"
                    required
                    placeholder="Enter your account email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    style={{ padding: "11px 14px", border: "1px solid var(--line)", borderRadius: "6px", fontSize: "0.9rem" }}
                  />
                </label>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="btn btn-primary"
                  style={{ padding: "11px", width: "100%", justifyContent: "center" }}
                >
                  {forgotLoading ? "Verifying..." : "Continue to Reset →"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} style={{ display: "grid", gap: "14px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                  <label htmlFor="forgot-new-password">New Password *</label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                      id="forgot-new-password"
                      type={showNewPassword ? "text" : "password"}
                      required
                      placeholder="Create a new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={{ padding: "11px 44px 11px 14px", border: "1px solid var(--line)", borderRadius: "6px", fontSize: "0.9rem", width: "100%" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      aria-pressed={showNewPassword}
                      title={showNewPassword ? "Hide password" : "Show password"}
                      style={{
                        position: "absolute",
                        right: "6px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748b",
                        fontSize: "1rem",
                        minWidth: "36px",
                        minHeight: "36px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span aria-hidden="true">{showNewPassword ? "👁️" : "🙈"}</span>
                    </button>
                  </div>
                </div>

                {/* Password Validation Checklist */}
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px 14px", fontSize: "0.78rem" }}>
                  <div style={{ fontWeight: 700, color: "#475569", marginBottom: "6px" }}>Password Requirements:</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
                    <span style={{ color: newPassword.length >= 8 ? "#16a34a" : "#64748b" }}>
                      {newPassword.length >= 8 ? "✓" : "•"} At least 8 chars
                    </span>
                    <span style={{ color: /[A-Z]/.test(newPassword) ? "#16a34a" : "#64748b" }}>
                      {/[A-Z]/.test(newPassword) ? "✓" : "•"} 1 Uppercase (A-Z)
                    </span>
                    <span style={{ color: /[a-z]/.test(newPassword) ? "#16a34a" : "#64748b" }}>
                      {/[a-z]/.test(newPassword) ? "✓" : "•"} 1 Lowercase (a-z)
                    </span>
                    <span style={{ color: /\d/.test(newPassword) ? "#16a34a" : "#64748b" }}>
                      {/\d/.test(newPassword) ? "✓" : "•"} 1 Number (0-9)
                    </span>
                    <span style={{ color: /[!@#$%^&*(),.?":{}|<>_~`/\\[\]=+-]/.test(newPassword) ? "#16a34a" : "#64748b", gridColumn: "span 2" }}>
                      {/[!@#$%^&*(),.?":{}|<>_~`/\\[\]=+-]/.test(newPassword) ? "✓" : "•"} 1 Special character (!@#$%^&*...)
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                  <label htmlFor="forgot-confirm-password">Confirm New Password *</label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                      id="forgot-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={{ padding: "11px 44px 11px 14px", border: "1px solid var(--line)", borderRadius: "6px", fontSize: "0.9rem", width: "100%" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      aria-pressed={showConfirmPassword}
                      title={showConfirmPassword ? "Hide password" : "Show password"}
                      style={{
                        position: "absolute",
                        right: "6px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748b",
                        fontSize: "1rem",
                        minWidth: "36px",
                        minHeight: "36px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span aria-hidden="true">{showConfirmPassword ? "👁️" : "🙈"}</span>
                    </button>
                  </div>
                  {confirmPassword && (
                    <span style={{ fontSize: "0.75rem", color: newPassword === confirmPassword ? "#16a34a" : "#dc2626" }}>
                      {newPassword === confirmPassword ? "✓ Passwords match" : "✕ Passwords do not match"}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="btn btn-primary"
                  style={{ padding: "11px", width: "100%", justifyContent: "center" }}
                >
                  {forgotLoading ? "Updating Password..." : "Save New Password"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
