import express from "express";
import { getCompanyDetails } from "../controllers/companyController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", authMiddleware, getCompanyDetails);

export default router;