
"use client";

import TaskTable from "@/components/task-management/table";

export default function EmployeeDashboard({
  user,
  tasks = [],
  loading,
  updatingTaskId,
  onStatusChange,
}) {
  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "TODO"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const cards = [
    {
      title: "Total Tasks",
      value: totalTasks,
      color: "text-slate-900",
      icon: "📋",
    },
    {
      title: "Pending",
      value: pendingTasks,
      color: "text-amber-600",
      icon: "⏳",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      color: "text-blue-600",
      icon: "⚡",
    },
    {
      title: "Completed",
      value: completedTasks,
      color: "text-green-600",
      icon: "✓",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Welcome section */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.name || "Employee"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here&apos;s an overview of your assigned tasks.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {card.title}
              </p>
              <span className="text-xl">{card.icon}</span>
            </div>

            <p className={`mt-3 text-3xl font-bold ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Employee information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          My Profile
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Name</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {user?.name || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {user?.email || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Role</p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {user?.role || "—"}
            </p>
          </div>

          {user?.role?.toUpperCase() !== "ADMIN" && (
            <div>
              <p className="text-xs text-slate-500">Reporting Manager</p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {user?.managerName || "Not assigned"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* My Tasks */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            My Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            View and update the status of your assigned tasks.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading your tasks...
          </div>
        ) : (
          <TaskTable
            tasks={tasks}
            onStatusChange={onStatusChange}
            updatingTaskId={updatingTaskId}
          />
        )}
      </div>
    </div>
  );
}
