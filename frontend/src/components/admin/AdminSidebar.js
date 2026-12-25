
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import api from "@/lib/api";

const links = [
  {
    href: "/dashboard",
    label: "Dashboard",
    roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"],
    icon: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  },
  {
    href: "/employees",
    label: "Employee Management",
    roles: ["ADMIN"],
    icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  },
  {
    href: "/task-management",
    label: "Task Management",
    roles: ["ADMIN", "MANAGER", "TEAM_LEAD"],
    icon: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  },
  {
    href: "/employee-dashboard",
    label: "My Tasks",
    roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"],
    icon: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 12h6M9 16h6",
  },
  {
    href: "/company",
    label: "Company Details",
    roles: ["ADMIN"],
    icon: "M3 21h18M5 21V5a2 2 0 0 1 2-2h6v18M13 9h4a2 2 0 0 1 2 2v10M9 8h.01M9 12h.01M9 16h.01",
  },
  {
    href: "/profile",
    label: "My Profile",
    roles: ["ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"],
    icon: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user || response.data;
        setRole(user.role?.toUpperCase());
      } catch (error) {
        console.error("Failed to fetch user role:", error);
      }
    }

    fetchUser();
  }, []);

  const visibleLinks = links.filter((link) =>
    link.roles.includes(role)
  );

  return (
    <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:overflow-y-auto md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <Link
        href="/dashboard"
        className="hidden px-7 py-5 text-lg font-bold text-slate-900 md:block"
      >
        TaskFlow
      </Link>

      <nav
        aria-label="Main menu"
        className="flex gap-1 overflow-x-auto p-3 md:flex-col md:p-4"
      >
        {visibleLinks.map((link) => {
          const active =
            pathname === link.href ||
            pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 shrink-0"
              >
                <path d={link.icon} />
              </svg>

              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
