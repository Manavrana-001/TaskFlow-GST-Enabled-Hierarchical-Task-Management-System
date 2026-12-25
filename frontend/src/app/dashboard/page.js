
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import AdminDashboard from "@/components/admin/admin-dashboard";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [userResponse, taskResponse, employeeResponse] = await Promise.all([
          api.get("/auth/me"), api.get("/tasks"), api.get("/employees"),
        ]);
        setUser(userResponse.data.user || userResponse.data);
        setTasks(taskResponse.data.tasks || []);
        setEmployees(employeeResponse.data.employees || []);
      } catch (err) {
        if (err.response?.status === 401) router.replace("/login");
        else setError(err.response?.data?.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  if (loading) return <div className="py-20 text-center text-sm text-slate-500">Loading dashboard...</div>;
  if (error) return <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  return <AdminDashboard user={user} tasks={tasks} employees={employees} />;
}
