import express from "express";
import {register,login} from "../controllers/authcontroller.js";
import authmmiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/me",authmmiddleware, (req, res) => {
    res.status(200).json({message: "User is authenticated", user: req.user});
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === "production" ? "none" : "lax"),
    domain: process.env.COOKIE_DOMAIN || undefined,
    path: "/",
  });
    res.status(200).json({
    success: true,message: "Logged out successfully",});
});

export default router;
