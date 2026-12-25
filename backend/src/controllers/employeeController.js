
import db from "../config/db.js";
import { users } from "../db/schema.js";
import { eq, and, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

// GET ALL EMPLOYEES
export async function getEmployees(req, res) {
  try {
    const companyId = req.user.companyId;

    const allUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        managerId: users.managerId,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.companyId, companyId));

    const role = req.user.role?.toUpperCase();
    let visibleIds;
    if (role === "ADMIN") {
      visibleIds = allUsers.map((employee) => employee.id);
    } else if (["MANAGER", "TEAM_LEAD"].includes(role)) {
      const reportingIds = new Set([req.user.id]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const employee of allUsers) {
          if (employee.managerId && reportingIds.has(employee.managerId) && !reportingIds.has(employee.id)) {
            reportingIds.add(employee.id);
            changed = true;
          }
        }
      }
      visibleIds = [...reportingIds];
    } else {
      visibleIds = [req.user.id];
    }

    const employees = allUsers.filter((employee) => visibleIds.includes(employee.id));

    const result = employees.map((employee) => ({
      ...employee,
      managerName:
        employees.find((e) => e.id === employee.managerId)?.name || null,
    }));

    return res.status(200).json({
      success: true,
      employees: result,
    });
  } catch (error) {
    console.error("Get employees error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch employees",
    });
  }
}

// ADD EMPLOYEE
export async function addEmployee(req, res) {
  try {
    const { name, email, password, role, managerId } = req.body;
    const companyId = req.user.companyId;

    // Only Admin can add employees
    if (req.user.role?.toUpperCase() !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can add employees",
      });
    }

    // Validate required fields
    if (!name || !email || !password || !role || !managerId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedRole = role.toUpperCase();
    const normalizedEmail = email.trim().toLowerCase();

    const allowedRoles = ["MANAGER", "TEAM_LEAD", "EMPLOYEE"];

    if (!allowedRoles.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee role",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // User login uses email as its identifier, so keep it unique across companies.
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(sql`lower(${users.email})`, normalizedEmail));

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Employee email already exists",
      });
    }

    // Validate reporting manager belongs to same company
    const [manager] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.id, managerId),
          eq(users.companyId, companyId),
          eq(users.isActive, true)
        )
      );

    if (!manager) {
      return res.status(400).json({
        success: false,
        message: "Invalid reporting manager",
      });
    }

    const managerRole = manager.role?.toUpperCase();

    if (!["ADMIN", "MANAGER", "TEAM_LEAD"].includes(managerRole)) {
      return res.status(400).json({
        success: false,
        message: "Selected user cannot be a reporting manager",
      });
    }

    // Validate reporting hierarchy
    if (
      normalizedRole === "MANAGER" &&
      managerRole !== "ADMIN"
    ) {
      return res.status(400).json({
        success: false,
        message: "A Manager must report to an Admin",
      });
    }

    if (
      normalizedRole === "TEAM_LEAD" &&
      !["ADMIN", "MANAGER"].includes(managerRole)
    ) {
      return res.status(400).json({
        success: false,
        message: "A Team Lead must report to an Admin or Manager",
      });
    }

    if (
      normalizedRole === "EMPLOYEE" &&
      !["ADMIN", "MANAGER", "TEAM_LEAD"].includes(managerRole)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid reporting manager for Employee",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert employee
    const [newEmployee] = await db
      .insert(users)
      .values({
        companyId,
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: normalizedRole,
        managerId,
        isActive: true,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        managerId: users.managerId,
        isActive: users.isActive,
      });

    return res.status(201).json({
      success: true,
      message: "Employee added successfully",
      employee: newEmployee,
    });
  } catch (error) {
    console.error("Add employee error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add employee",
    });
  }
}

// UPDATE EMPLOYEE PROFILE
export async function updateEmployee(req, res) {
  try {
    if (req.user.role?.toUpperCase() !== "ADMIN") {
      return res.status(403).json({ success: false, message: "Only Admin can edit employee profiles" });
    }

    const { id } = req.params;
    const { name, email, role, managerId } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedRole = role?.toUpperCase();

    if (!name?.trim() || !normalizedEmail || !normalizedRole || !managerId) {
      return res.status(400).json({ success: false, message: "Name, email, role and reporting manager are required" });
    }
    if (!["MANAGER", "TEAM_LEAD", "EMPLOYEE"].includes(normalizedRole)) {
      return res.status(400).json({ success: false, message: "Invalid employee role" });
    }

    const companyId = req.user.companyId;
    const [employee] = await db.select().from(users).where(and(eq(users.id, id), eq(users.companyId, companyId)));
    
    if (!employee || employee.role?.toUpperCase() === "ADMIN") {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }

    const [duplicate] = await db.select({ id: users.id }).from(users).where(eq(sql`lower(${users.email})`, normalizedEmail));
    if (duplicate && duplicate.id !== id) {
      return res.status(409).json({ success: false, message: "Email is already in use" });
    }

    const [manager] = await db.select({ id: users.id, role: users.role, isActive: users.isActive }).from(users)
      .where(and(eq(users.id, managerId), eq(users.companyId, companyId)));
    if (!manager || !manager.isActive) {
      return res.status(400).json({ success: false, message: "Select an active reporting manager in this company" });
    }
    const managerRole = manager.role.toUpperCase();
    const allowedManagerRoles = normalizedRole === "MANAGER" ? ["ADMIN"]
      : normalizedRole === "TEAM_LEAD" ? ["ADMIN", "MANAGER"] : ["ADMIN", "MANAGER", "TEAM_LEAD"];
    if (!allowedManagerRoles.includes(managerRole)) {
      return res.status(400).json({ success: false, message: "Reporting manager does not match the selected role" });
    }

    // Prevent moving this employee beneath one of their own reports.
    const companyUsers = await db.select({ id: users.id, managerId: users.managerId }).from(users).where(eq(users.companyId, companyId));
    const descendants = new Set([id]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const user of companyUsers) {
        if (user.managerId && descendants.has(user.managerId) && !descendants.has(user.id)) {
          descendants.add(user.id);
          changed = true;
        }
      }
    }
    if (descendants.has(managerId)) {
      return res.status(400).json({ success: false, message: "An employee cannot report to themselves or their own report" });
    }

    const [updatedEmployee] = await db.update(users).set({
      name: name.trim(), email: normalizedEmail, role: normalizedRole, managerId,
    }).where(and(eq(users.id, id), eq(users.companyId, companyId))).returning({
      id: users.id, name: users.name, email: users.email, role: users.role,
      managerId: users.managerId, isActive: users.isActive,
    });
    return res.status(200).json({ success: true, message: "Employee profile updated", employee: updatedEmployee });
  } catch (error) {
    console.error("Update employee error:", error);
    return res.status(500).json({ success: false, message: "Failed to update employee profile" });
  }
}

// ACTIVATE / DEACTIVATE EMPLOYEE
export async function updateEmployeeStatus(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    const companyId = req.user.companyId;

    // Only Admin can update employee status
    if (req.user.role?.toUpperCase() !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can update employee status",
      });
    }

    // Validate input
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    // Find employee in the same company
    const [employee] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.id, id),
          eq(users.companyId, companyId)
        )
      );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Prevent changing Admin account status
    if (employee.role?.toUpperCase() === "ADMIN") {
      return res.status(400).json({
        success: false,
        message: "Admin account status cannot be changed",
      });
    }

    // Update status
    const [updatedEmployee] = await db
      .update(users)
      .set({ isActive })
      .where(
        and(
          eq(users.id, id),
          eq(users.companyId, companyId)
        )
      )
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      });

    return res.status(200).json({
      success: true,
      message: `Employee ${isActive ? "activated" : "deactivated"} successfully`,
      employee: updatedEmployee,
    });

  } catch (error) {
    console.error("Update employee status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update employee status",
    });
  }
}
