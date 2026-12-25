"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        setError("Could not load your profile. Please refresh the page.");
      }
    }

    fetchProfile();
  }, []);

  if (error) {
    return <p role="alert" className="p-6 text-center text-red-600">{error}</p>;
  }

  if (!user) {
    return <p className="p-6 text-center text-slate-500">Loading profile...</p>;
  }

  const initial = (user.name || user.role || "?").charAt(0).toUpperCase();

  const details = [
    { label: "Full name", value: user.name },
    { label: "Email address", value: user.email },
    { label: "Role", value: user.role },
    ...(user.role?.toUpperCase() === "ADMIN" ? [] : [{ label: "Reporting Manager", value: user.managerName || "Not assigned" }]),
  ];

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 text-slate-900">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <p className="mt-1 text-sm text-slate-500">Your account information.</p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-4 p-6">
          <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-2xl font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold">{user.name || "Name not available"}</p>
            <p className="break-all text-sm text-slate-500">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              {user.role}
            </span>
          </div>
        </div>

        <dl className="divide-y divide-slate-200 border-t border-slate-200">
          {details.map((item) => (
            <div key={item.label} className="grid gap-1 px-6 py-4 sm:grid-cols-3">
              <dt className="text-sm text-slate-500">{item.label}</dt>
              <dd className="break-all font-medium sm:col-span-2">{item.value || "Not available"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
