
import db from "../config/db.js";
import { tasks } from "../db/taskSchema.js";
import { users } from "../db/schema.js";
import { eq, and, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

// Aliases for joining users twice
const assigneeUser = alias(users, "assignee");
const creatorUser = alias(users, "creator");

// CREATE TASK
export async function createTask(req, res) {
  try {
    const {
      title,
      description,
      assignedTo,
      priority,
      dueDate,
    } = req.body;

    const companyId = req.user.companyId;
    const createdBy = req.user.id;
    const role = req.user.role?.toUpperCase();

    // Only Admin, Manager and Team Lead can create tasks
    if (!["ADMIN", "MANAGER", "TEAM_LEAD"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to create tasks",
      });
    }

    // Validate required fields
    if (!title || !assignedTo || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Title, assignee and due date are required",
      });
    }

    // Validate priority
    const allowedPriorities = ["LOW", "MEDIUM", "HIGH"];
    const normalizedPriority = (priority || "MEDIUM").toUpperCase();

    if (!allowedPriorities.includes(normalizedPriority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    // Validate due date
    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }

    // Find assignee in the same company
    const [assignee] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.id, assignedTo),
          eq(users.companyId, companyId),
          eq(users.isActive, true)
        )
      );

    if (!assignee) {
      return res.status(400).json({
        success: false,
        message: "Invalid or inactive assignee",
      });
    }

    // Check assignment permissions
    if (role === "MANAGER" || role === "TEAM_LEAD") {
      let currentManagerId = assignee.managerId;
      let isInReportingScope = false;

      while (currentManagerId) {
        if (currentManagerId === createdBy) {
          isInReportingScope = true;
          break;
        }

        const [manager] = await db
          .select({
            id: users.id,
            managerId: users.managerId,
          })
          .from(users)
          .where(
            and(
              eq(users.id, currentManagerId),
              eq(users.companyId, companyId)
            )
          );

        if (!manager) break;

        currentManagerId = manager.managerId;
      }

      if (!isInReportingScope) {
        return res.status(403).json({
          success: false,
          message:
            "You can only assign tasks within your reporting hierarchy",
        });
      }
    }

    // Insert task
    const [newTask] = await db
      .insert(tasks)
      .values({
        companyId,
        title: title.trim(),
        description: description?.trim() || null,
        assignedTo,
        createdBy,
        priority: normalizedPriority,
        status: "TODO",
        dueDate: parsedDueDate,
      })
      .returning();

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: newTask,
    });
  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
}

// GET TASKS
export async function getTasks(req, res) {
  try {
    const companyId = req.user.companyId;
    const userId = req.user.id;
    const role = req.user.role?.toUpperCase();

    let taskCondition;

    // Admin can view all company tasks
    if (role === "ADMIN") {
      taskCondition = eq(tasks.companyId, companyId);
    }

    // Employee can view only assigned tasks
    else if (role === "EMPLOYEE") {
      taskCondition = and(
        eq(tasks.companyId, companyId),
        eq(tasks.assignedTo, userId)
      );
    }

    // Manager and Team Lead can view tasks within reporting hierarchy
    else if (["MANAGER", "TEAM_LEAD"].includes(role)) {
      const allUsers = await db
        .select({
          id: users.id,
          managerId: users.managerId,
        })
        .from(users)
        .where(eq(users.companyId, companyId));

      // Find all downstream users
      const reportingIds = new Set([userId]);

      let changed = true;

      while (changed) {
        changed = false;

        for (const user of allUsers) {
          if (
            user.managerId &&
            reportingIds.has(user.managerId) &&
            !reportingIds.has(user.id)
          ) {
            reportingIds.add(user.id);
            changed = true;
          }
        }
      }

      const scopeIds = [...reportingIds];

      taskCondition = and(
        eq(tasks.companyId, companyId),
        inArray(tasks.assignedTo, scopeIds)
      );
    } else {
      return res.status(403).json({
        success: false,
        message: "Invalid user role",
      });
    }

    // Fetch tasks with assignee and creator names
    const visibleTasks = await db
      .select({
        id: tasks.id,
        companyId: tasks.companyId,
        title: tasks.title,
        description: tasks.description,
        assignedTo: tasks.assignedTo,
        assignedToName: assigneeUser.name,
        createdBy: tasks.createdBy,
        creatorName: creatorUser.name,
        priority: tasks.priority,
        status: tasks.status,
        dueDate: tasks.dueDate,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
      })
      .from(tasks)
      .leftJoin(
        assigneeUser,
        eq(tasks.assignedTo, assigneeUser.id)
      )
      .leftJoin(
        creatorUser,
        eq(tasks.createdBy, creatorUser.id)
      )
      .where(taskCondition);

    return res.status(200).json({
      success: true,
      tasks: visibleTasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
}

// UPDATE TASK STATUS
export async function updateTaskStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const userId = req.user.id;
    const companyId = req.user.companyId;
    const role = req.user.role?.toUpperCase();

    const allowedStatuses = ["TODO", "IN_PROGRESS", "COMPLETED"];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      });
    }

    // Find task in the same company
    const [task] = await db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.id, id),
          eq(tasks.companyId, companyId)
        )
      );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Only the assignee or Admin can update status
    if (task.assignedTo !== userId && role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this task",
      });
    }

    // Update task status
    const [updatedTask] = await db
      .update(tasks)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(tasks.id, id),
          eq(tasks.companyId, companyId)
        )
      )
      .returning();

    return res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update task status",
    });
  }
}
