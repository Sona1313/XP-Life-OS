"use client";

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";

export default function LoginPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setChecking(false);
      if (user) {
        window.location.href = "/";
      }
    });
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          scopes:
            "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly",
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setError(error.message);
        setLoading(false);
      }
    } catch (err: any) {
      setError(
        "Cannot reach authentication server. Check your network or Supabase project status."
      );
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="xp-login-root">
        <div className="xp-login-spinner" />
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Roboto+Mono:wght@400;500;700&display=swap');

        .xp-login-root {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #080A0E;
          font-family: 'Inter', system-ui, sans-serif;
          overflow: hidden;
          position: relative;
        }

        /* Animated grid background */
        .xp-login-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(32, 213, 165, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(32, 213, 165, 0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          animation: gridDrift 20s linear infinite;
        }

        @keyframes gridDrift {
          0% { transform: translateY(0); }
          100% { transform: translateY(48px); }
        }

        /* Ambient glows */
        .xp-login-glow-teal {
          position: absolute;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(32, 213, 165, 0.12) 0%, transparent 70%);
          top: -100px;
          left: -100px;
          animation: pulseGlow 6s ease-in-out infinite alternate;
          pointer-events: none;
        }
        .xp-login-glow-purple {
          position: absolute;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(138, 43, 226, 0.10) 0%, transparent 70%);
          bottom: -80px;
          right: -80px;
          animation: pulseGlow 8s ease-in-out infinite alternate-reverse;
          pointer-events: none;
        }

        @keyframes pulseGlow {
          0% { opacity: 0.6; transform: scale(1); }
          100% { opacity: 1; transform: scale(1.08); }
        }

        /* Card */
        .xp-login-card {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 420px;
          margin: 24px;
          padding: 48px 40px;
          background: rgba(18, 20, 27, 0.85);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(32, 213, 165, 0.18);
          border-radius: 20px;
          box-shadow:
            0 0 0 1px rgba(32, 213, 165, 0.06),
            0 32px 80px rgba(0, 0, 0, 0.6),
            inset 0 1px 0 rgba(255, 255, 255, 0.05);
          animation: cardIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* Corner accents */
        .xp-login-card::before, .xp-login-card::after {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          border-color: rgba(32, 213, 165, 0.5);
          border-style: solid;
        }
        .xp-login-card::before {
          top: -1px; left: -1px;
          border-width: 2px 0 0 2px;
          border-radius: 20px 0 0 0;
        }
        .xp-login-card::after {
          bottom: -1px; right: -1px;
          border-width: 0 2px 2px 0;
          border-radius: 0 0 20px 0;
        }

        /* Logo / brand */
        .xp-login-logo-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 36px;
          animation: fadeUp 0.5s 0.1s both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .xp-login-badge {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 72px;
          height: 72px;
          border-radius: 20px;
          background: linear-gradient(135deg, rgba(32, 213, 165, 0.15), rgba(138, 43, 226, 0.15));
          border: 1px solid rgba(32, 213, 165, 0.3);
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }

        .xp-login-badge::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(32, 213, 165, 0.1), transparent 60%);
        }

        .xp-login-badge-text {
          font-family: 'Roboto Mono', monospace;
          font-size: 1.8rem;
          font-weight: 700;
          color: #20D5A5;
          letter-spacing: 0.08em;
          position: relative;
          z-index: 1;
        }

        .xp-login-title {
          font-family: 'Roboto Mono', monospace;
          font-size: 1.4rem;
          font-weight: 700;
          color: #FFFFFF;
          letter-spacing: 0.12em;
          margin-bottom: 6px;
        }

        .xp-login-subtitle {
          font-size: 0.75rem;
          color: rgba(160, 160, 165, 0.8);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          font-family: 'Roboto Mono', monospace;
        }

        /* Divider */
        .xp-login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
          animation: fadeUp 0.5s 0.2s both;
        }
        .xp-login-divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(42, 42, 48, 0.8), transparent);
        }
        .xp-login-divider-text {
          font-family: 'Roboto Mono', monospace;
          font-size: 0.65rem;
          color: #4A4A52;
          letter-spacing: 0.2em;
          text-transform: uppercase;
        }

        /* Stats row */
        .xp-login-stats {
          display: flex;
          justify-content: space-between;
          padding: 16px;
          background: rgba(32, 213, 165, 0.04);
          border: 1px solid rgba(32, 213, 165, 0.08);
          border-radius: 12px;
          margin-bottom: 28px;
          animation: fadeUp 0.5s 0.25s both;
        }
        .xp-login-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .xp-login-stat-val {
          font-family: 'Roboto Mono', monospace;
          font-size: 1rem;
          font-weight: 700;
          color: #20D5A5;
        }
        .xp-login-stat-label {
          font-family: 'Roboto Mono', monospace;
          font-size: 0.58rem;
          color: #4A4A52;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        /* Google login button */
        .xp-login-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 14px 24px;
          background: linear-gradient(135deg, rgba(32, 213, 165, 0.12), rgba(32, 213, 165, 0.06));
          border: 1px solid rgba(32, 213, 165, 0.35);
          border-radius: 12px;
          color: #20D5A5;
          font-family: 'Roboto Mono', monospace;
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.25s ease;
          position: relative;
          overflow: hidden;
          animation: fadeUp 0.5s 0.3s both;
        }

        .xp-login-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(32, 213, 165, 0.1), transparent);
          transition: left 0.5s ease;
        }

        .xp-login-btn:hover::before {
          left: 100%;
        }

        .xp-login-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, rgba(32, 213, 165, 0.2), rgba(32, 213, 165, 0.1));
          border-color: rgba(32, 213, 165, 0.6);
          box-shadow: 0 0 24px rgba(32, 213, 165, 0.2), 0 4px 16px rgba(0, 0, 0, 0.3);
          transform: translateY(-1px);
        }

        .xp-login-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .xp-login-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .xp-login-btn-loading {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(32, 213, 165, 0.3);
          border-top-color: #20D5A5;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Error box */
        .xp-login-error {
          margin-top: 16px;
          padding: 12px 14px;
          background: rgba(255, 59, 48, 0.08);
          border: 1px solid rgba(255, 59, 48, 0.25);
          border-radius: 10px;
          font-family: 'Roboto Mono', monospace;
          font-size: 0.7rem;
          color: #FF6B61;
          line-height: 1.5;
          letter-spacing: 0.02em;
          animation: fadeUp 0.3s both;
        }

        .xp-login-error-title {
          font-weight: 700;
          color: #FF3B30;
          display: block;
          margin-bottom: 4px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        /* Footer note */
        .xp-login-footer {
          margin-top: 24px;
          text-align: center;
          font-family: 'Roboto Mono', monospace;
          font-size: 0.62rem;
          color: #2A2A38;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          animation: fadeUp 0.5s 0.4s both;
        }

        .xp-login-spinner {
          width: 32px;
          height: 32px;
          border: 2px solid rgba(32, 213, 165, 0.2);
          border-top-color: #20D5A5;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        /* Google icon */
        .google-icon {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
        }
      `}</style>

      <div className="xp-login-root">
        <div className="xp-login-glow-teal" />
        <div className="xp-login-glow-purple" />

        <div className="xp-login-card">
          {/* Logo */}
          <div className="xp-login-logo-wrap">
            <div className="xp-login-badge">
              <span className="xp-login-badge-text">XP</span>
            </div>
            <div className="xp-login-title">OPERATOR ACCESS</div>
            <div className="xp-login-subtitle">Personal Life OS · v2.0</div>
          </div>

          {/* Quick stats */}
          <div className="xp-login-stats">
            <div className="xp-login-stat">
              <span className="xp-login-stat-val">9</span>
              <span className="xp-login-stat-label">Systems</span>
            </div>
            <div className="xp-login-stat">
              <span className="xp-login-stat-val">∞</span>
              <span className="xp-login-stat-label">Captures</span>
            </div>
            <div className="xp-login-stat">
              <span className="xp-login-stat-val">24/7</span>
              <span className="xp-login-stat-label">Tracking</span>
            </div>
          </div>

          {/* Divider */}
          <div className="xp-login-divider">
            <div className="xp-login-divider-line" />
            <span className="xp-login-divider-text">Authenticate</span>
            <div className="xp-login-divider-line" />
          </div>

          {/* Google button */}
          <button
            id="google-login-btn"
            className="xp-login-btn"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="xp-login-btn-loading" />
                Initializing...
              </>
            ) : (
              <>
                <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </>
            )}
          </button>

          {/* Error */}
          {error && (
            <div className="xp-login-error">
              <span className="xp-login-error-title">⚠ Auth Error</span>
              {error}
              {error.includes("network") || error.includes("fetch") || error.includes("reach") ? (
                <div style={{ marginTop: "8px", color: "#A0A0A5" }}>
                  → Check{" "}
                  <a
                    href="https://app.supabase.com"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#20D5A5" }}
                  >
                    app.supabase.com
                  </a>{" "}
                  to ensure your project is active and the URL in{" "}
                  <code style={{ color: "#FFB800" }}>.env</code> is correct.
                </div>
              ) : null}
            </div>
          )}

          {/* Footer */}
          <div className="xp-login-footer">
            Secured via Supabase OAuth · Google Calendar Scope
          </div>
        </div>
      </div>
    </>
  );
}
