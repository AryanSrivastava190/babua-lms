"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data }) => {
      setLoggedIn(!!data.session);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 80,
        background: "#000",
        borderBottom: "1px solid #222",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 40px",
        zIndex: 100,
      }}
    >
      {/* LOGO */}
      <Link href="/" style={{ fontWeight: 800, fontSize: 18 }}>
        Babua LMS
      </Link>

      {/* LINKS */}
      <div
        style={{
          display: "flex",
          gap: 24,
          alignItems: "center",
        }}
      >
        {/* Public links */}
        <Link href="/mentor">Mentor</Link>

        {loggedIn && (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/course">Courses</Link>
          </>
        )}

        {/* Auth buttons */}
        {loggedIn === false && (
          <>
            <Link href="/login">Login</Link>
            <Link
              href="/signup"
              style={{
                background: "#fff",
                color: "#000",
                padding: "8px 14px",
                borderRadius: 8,
                fontWeight: 600,
              }}
            >
              Sign Up
            </Link>
          </>
        )}

        {loggedIn === true && (
          <button
            onClick={handleLogout}
            style={{
              background: "#fff",
              color: "#000",
              padding: "8px 14px",
              borderRadius: 8,
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}
