
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import EmployeeTable from "@/components/admin/EmployeeTable";
import AddEmployeeModal from "@/components/admin/AddEmployeeModal";
import EditEmployeeModal from "@/components/admin/EditEmployeeModal";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [error, setError] = useState("");
  const [updatingEmployeeId, setUpdatingEmployeeId] = useState(null);

  async function fetchEmployees() {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/employees");
      setEmployees(res.data.employees || []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to fetch employees."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => { void fetchEmployees(); }, 0);
    return () => clearTimeout(timer);
  }, []);

  async function handleAddEmployee(formData) {
  try {
    await api.post("/employees", formData);
    await fetchEmployees();
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to add employee."
    );
  }
}
async function handleStatusChange(employee, isActive) {
  try {
    setUpdatingEmployeeId(employee.id);
    setError("");

    await api.patch(`/employees/${employee.id}/status`, {
      isActive,
    });

    await fetchEmployees();
  } catch (error) {
    setError(
      error.response?.data?.message || "Failed to update employee status."
    );
  } finally {
    setUpdatingEmployeeId(null);
  }
}

async function handleEditEmployee(id, formData) {
  try {
    await api.patch(`/employees/${id}`, formData);
    await fetchEmployees();
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to update employee profile.");
  }
}

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Employee Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage employees, roles and reporting managers.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Add Employee
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Employees</p>
          <h2 className="mt-2 text-2xl font-bold">
            {employees.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Active Employees</p>
          <h2 className="mt-2 text-2xl font-bold">
            {employees.filter((e) => e.isActive).length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Inactive Employees</p>
          <h2 className="mt-2 text-2xl font-bold">
            {employees.filter((e) => !e.isActive).length}
          </h2>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading employees...</p>
      ) : error ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      ) : (
        <EmployeeTable
  employees={employees}
  updatingEmployeeId={updatingEmployeeId}
  onStatusChange={handleStatusChange}
  onEdit={setEditingEmployee}
/>
      )}

      <AddEmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddEmployee}
        employees={employees}
      />
      <EditEmployeeModal key={editingEmployee?.id || "closed"} employee={editingEmployee} employees={employees} onClose={() => setEditingEmployee(null)} onSubmit={handleEditEmployee} />
    </div>
  );
}
