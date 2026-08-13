"use client";

import { createClient } from "@/utils/supabase/client";
import { LogIn, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signInWithOAuth({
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
    } catch {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
  };

  if (user) {
    return (
      <button
        onClick={handleLogout}
        className="btn-secondary"
        style={{ width: "100%", justifyContent: "center", marginTop: "16px" }}
      >
        <LogOut size={16} /> LOGOUT
      </button>
    );
  }

  return (
    <button
      onClick={handleLogin}
      disabled={loading}
      className="btn-primary"
      style={{ width: "100%", justifyContent: "center", marginTop: "16px" }}
    >
      <LogIn size={16} /> {loading ? "CONNECTING..." : "GOOGLE LOGIN"}
    </button>
  );
}
