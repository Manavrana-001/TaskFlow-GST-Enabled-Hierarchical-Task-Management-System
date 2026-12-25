
"use client";

const headings = ["Task", "Assigned To", "Priority", "Due Date", "Status"];

const priorityStyles = {
  HIGH: "bg-red-50 text-red-700",
  MEDIUM: "bg-amber-50 text-amber-800",
  LOW: "bg-green-50 text-green-700",
};

const statusStyles = {
  TODO: "border-slate-200 bg-slate-100 text-slate-700",
  IN_PROGRESS: "border-blue-200 bg-blue-50 text-blue-700",
  COMPLETED: "border-green-200 bg-green-50 text-green-700",
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TaskTable({
  tasks = [],
  onStatusChange,
  updatingTaskId,
}) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <h3 className="font-semibold text-slate-800">No tasks found</h3>
        <p className="mt-1 text-sm text-slate-500">
          Create a task to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="font-semibold text-slate-900">All Tasks</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {headings.map((heading) => (
                <th key={heading} className="px-5 py-3 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-slate-50">
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-900">
                    {task.title}
                  </p>
                  <p
                    title={task.description}
                    className="mt-1 max-w-xs truncate text-xs text-slate-500"
                  >
                    {task.description || "No description"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                      {(task.assignedToName || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="text-slate-700">
                      {task.assignedToName || "Name not available"}
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      priorityStyles[task.priority] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {task.priority}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {formatDate(task.dueDate)}
                </td>

                <td className="px-5 py-4">
                  <select
                    aria-label={`Status of ${task.title}`}
                    value={task.status}
                    disabled={updatingTaskId === task.id}
                    onChange={(e) =>
                      onStatusChange?.(task.id, e.target.value)
                    }
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-wait disabled:opacity-50 ${
                      statusStyles[task.status] || ""
                    }`}
                  >
                    <option value="TODO">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
