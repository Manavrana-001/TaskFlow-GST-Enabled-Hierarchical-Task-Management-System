"use client";

import { useState } from "react";

const emptyForm = { name: "", email: "", role: "EMPLOYEE", managerId: "" };

export default function EditEmployeeModal({ employee, employees = [], onClose, onSubmit }) {
  const [form, setForm] = useState(() => employee ? { name: employee.name || "", email: employee.email || "", role: employee.role?.toUpperCase() || "EMPLOYEE", managerId: employee.managerId || "" } : emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!employee) return null;
  const managers = employees.filter((item) => item.id !== employee.id && item.isActive && ["ADMIN", "MANAGER", "TEAM_LEAD"].includes(item.role?.toUpperCase()));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit(employee.id, { ...form, email: form.email.trim().toLowerCase() });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update employee profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Edit employee profile</h2>
          <button type="button" onClick={onClose} className="text-xl text-slate-400 hover:text-slate-700" aria-label="Close">×</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium">Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
          <label className="block text-sm font-medium">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
          <label className="block text-sm font-medium">Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"><option value="MANAGER">Manager</option><option value="TEAM_LEAD">Team Lead</option><option value="EMPLOYEE">Employee</option></select></label>
          <label className="block text-sm font-medium">Reporting manager<select required value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"><option value="">Select reporting manager</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.name} ({manager.role})</option>)}</select></label>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">Cancel</button><button disabled={loading} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{loading ? "Saving..." : "Save changes"}</button></div>
        </form>
      </div>
    </div>
  );
}
