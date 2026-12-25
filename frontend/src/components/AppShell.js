"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";

const publicRoutes = new Set(["/", "/login", "/register"]);

export default function AppShell({ children }) {
  const pathname = usePathname();

  if (publicRoutes.has(pathname)) return children;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 flex-col bg-slate-50 md:flex-row">
        <AdminSidebar />
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
