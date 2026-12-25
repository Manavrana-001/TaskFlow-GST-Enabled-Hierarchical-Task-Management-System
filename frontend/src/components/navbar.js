"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProfileModal from "./ProfileModal";

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [businessName, setBusinessName] = useState("");

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (err) {
        if (err.response?.status === 401) {
          router.replace("/login");
        } else {
          setError("Could not load user.");
        }
      }
    }

    loadUser();
  }, [router]);

  useEffect(() => {
    async function loadBusinessName() {
      try {
        const response = await api.get("/company/me");
        const company = response.data.company;
        setBusinessName(company?.tradeName || company?.legalName || "");
      } catch {
        setBusinessName("");
      }
    }

    loadBusinessName();
  }, []);

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
      setUser(null);
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Logout failed. Please try again.");
    }
  }

  return (
    <header className="sticky top-0 z-10 h-16 border-b border-slate-200 bg-white text-slate-900">
      <nav className="flex h-full w-full items-center justify-between gap-3 px-5">
        <Link href="/dashboard" className="min-w-0 truncate text-lg font-bold">
          {businessName || "TaskFlow"}
        </Link>

        <div className="ml-auto flex shrink-0 items-center gap-4 sm:gap-6">
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {user ? (
            <>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {user.role}
              </span>
              <ProfileModal user={user} onLogout={handleLogout} />
            </>
          ) : (
            !error && <p className="text-sm text-slate-500">Loading...</p>
          )}
        </div>
      </nav>
    </header>
  );
}