import Link from "next/link";

export default function AdminDashboard({ user, tasks = [], employees = [] }) {
  const completedTasks = tasks.filter((task) => task.status === "COMPLETED").length;
  const activeEmployees = employees.filter((employee) => employee.isActive).length;
  const cards = [
    { label: "Team members", value: employees.length, detail: `${activeEmployees} active` },
    { label: "Tasks in scope", value: tasks.length, detail: "Across your reporting team" },
    { label: "In progress", value: tasks.filter((task) => task.status === "IN_PROGRESS").length, detail: "Currently underway" },
    { label: "Completed", value: completedTasks, detail: "Tasks completed" },
  ];

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-indigo-600">{user?.role || "Team"} workspace</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Welcome, {user?.name || "there"}</h1>
        <p className="mt-2 text-sm text-slate-500">Here is a current view of your team and its work.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <section key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
            <p className="mt-1 text-xs text-slate-500">{card.detail}</p>
          </section>
        ))}
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">Task workflow</h2>
            <p className="mt-1 text-sm text-slate-500">Assignments and visibility follow your reporting hierarchy.</p>
          </div>
          <Link href="/task-management" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Manage tasks</Link>
        </div>
      </section>
    </div>
  );
}
