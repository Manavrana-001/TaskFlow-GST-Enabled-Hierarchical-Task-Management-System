import express from "express";
import { verifyGST } from "../controllers/gstController.js";

const router = express.Router();

router.post("/verify", verifyGST);

export default router;