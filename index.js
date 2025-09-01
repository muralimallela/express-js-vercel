import express, { json } from "express";
import authRoutes from "./routes/auth.routes";
import authMiddleware from "./middleware/auth.middleware";
import roleMiddleware from "./middleware/role.middleware";
import { AppDataSource } from "./db/data-sources";
require("dotenv").config();

const app = express();
app.use(json());

// Connect to DB first
AppDataSource.initialize()
  .then(() => {
    console.log("✅ Connected to SQLite with TypeORM");

    // Public
    app.use("/auth", authRoutes);

    // Protected: Any logged-in user
    app.get("/protected", authMiddleware, (req, res) => {
      res.json({ message: `Hello ${req.user.username}, you are authorized!` });
    });

    // Admin only
    app.get("/admin", authMiddleware, roleMiddleware("admin"), (req, res) => {
      res.json({ message: `Welcome Admin ${req.user.username}` });
    });

    // Start server only after DB is ready
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err);
    process.exit(1); // stop app if DB fails
  });
