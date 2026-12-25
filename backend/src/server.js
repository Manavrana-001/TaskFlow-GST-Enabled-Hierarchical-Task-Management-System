import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";

import authRoutes from "./routes/authRoutes.js";
import gstRoutes from "./routes/gstRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js"
import taskRoutes from "./routes/taskRoutes.js";

const app = express();
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be configured before starting the backend.");
}

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);


app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true

}));


app.use("/api/auth", authRoutes);
app.use("/api/gst", gstRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/tasks", taskRoutes);


app.get("/", (req, res) => 
  {res.send("Task Management API is running");
  });

app.get("/health", (req, res) => 
  res.status(200).json({ status: "ok" })
);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});