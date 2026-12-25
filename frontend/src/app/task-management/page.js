"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

import TaskTable from "@/components/task-management/table";
import CreateTaskModal from "@/components/task-management/CreateTaskModal";

export default function TaskManagementPage() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  async function fetchData() {
    try {
      setLoading(true);
      setError("");

      const [taskRes, employeeRes] = await Promise.all([
        api.get("/tasks"),
        api.get("/employees"),
      ]);

      setTasks(taskRes.data.tasks || []);
      setEmployees(employeeRes.data.employees || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load task data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => { void fetchData(); }, 0);
    return () => clearTimeout(timer);
  }, []);

  async function handleCreateTask(formData) {
    try {
      await api.post("/tasks", formData);
      await fetchData();
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to create task."
      );
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      setUpdatingTaskId(taskId);
      setError("");

      await api.patch(`/tasks/${taskId}/status`, {
        status,
      });

      await fetchData();
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to update task status."
      );
    } finally {
      setUpdatingTaskId(null);
    }
  }

  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;
  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Task Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, assign and track team tasks.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Create Task
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Tasks</p>
          <h2 className="mt-2 text-2xl font-bold">{totalTasks}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">In Progress</p>
          <h2 className="mt-2 text-2xl font-bold">{inProgressTasks}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Completed</p>
          <h2 className="mt-2 text-2xl font-bold">{completedTasks}</h2>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading tasks...</p>
      ) : (
        <TaskTable
          tasks={tasks}
          onStatusChange={handleStatusChange}
          updatingTaskId={updatingTaskId}
        />
      )}

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
        employees={employees}
      />
    </div>
  );
}
