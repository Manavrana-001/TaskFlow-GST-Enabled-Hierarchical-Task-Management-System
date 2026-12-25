
"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";
import EmployeeDashboard from "@/components/employee/employee-dashboard";

export default function EmployeeDashboardPage() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [userResponse, taskResponse] = await Promise.all([
        api.get("/auth/me"),
        api.get("/tasks"),
      ]);

      setUser(userResponse.data.user || userResponse.data);
      setTasks(taskResponse.data.tasks || []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(
        err.response?.data?.message || "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { void fetchData(); }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleStatusChange = async (taskId, status) => {
    try {
      setUpdatingTaskId(taskId);
      setError("");

      await api.patch(`/tasks/${taskId}/status`, { status });

      await fetchData();
    } catch (err) {
      console.error("Status update error:", err);
      setError(
        err.response?.data?.message || "Failed to update task status."
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="p-4 sm:p-6 lg:p-8">
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-500">
            Loading dashboard...
          </div>
        ) : (
          <EmployeeDashboard
            user={user}
            tasks={tasks}
            loading={loading}
            updatingTaskId={updatingTaskId}
            onStatusChange={handleStatusChange}
          />
        )}
      </main>
    </div>
  );
}
