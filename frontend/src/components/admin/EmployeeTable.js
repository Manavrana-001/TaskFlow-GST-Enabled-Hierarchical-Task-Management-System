
"use client";

const headings = ["Employee", "Role", "Reporting Manager", "Status"];

export default function EmployeeTable({
  employees = [],
  onEdit,
  onStatusChange,
  updatingEmployeeId,
}) {
  if (employees.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-2xl text-indigo-600">
          +
        </div>
        <h3 className="mt-3 font-semibold text-slate-800">
          No employees found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Add employees to start managing your team.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="font-semibold text-slate-900">Team members</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {employees.length} total
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {headings.map((heading) => (
                <th key={heading} className="px-5 py-3 font-semibold">
                  {heading}
                </th>
              ))}
              <th className="px-5 py-3 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {employees.map((employee) => {
              const isUpdating = updatingEmployeeId === employee.id;
              const isAdmin = employee.role?.toUpperCase() === "ADMIN";

              return (
                <tr key={employee.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                        {(employee.name || "?").charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {employee.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {employee.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {employee.role}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {employee.managerName || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        employee.isActive
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {employee.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {!isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEdit?.(employee)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              onStatusChange?.(employee, !employee.isActive)
                            }
                            className={`rounded-lg border border-slate-200 px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                              employee.isActive
                                ? "text-red-600 hover:bg-red-50"
                                : "text-green-600 hover:bg-green-50"
                            }`}
                          >
                            {isUpdating
                              ? "Updating..."
                              : employee.isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
