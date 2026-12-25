import express from "express";
import {
  getEmployees,
  addEmployee,
  updateEmployee,
  updateEmployeeStatus,
} from "../controllers/employeeController.js";
import authmmiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authmmiddleware, getEmployees);
router.post("/", authmmiddleware, addEmployee);
router.patch("/:id", authmmiddleware, updateEmployee);
router.patch("/:id/status", authmmiddleware, updateEmployeeStatus);

export default router;
