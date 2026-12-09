import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import taskRoutes from "./routes/taskRoutes";
import authRoutes from "./routes/authRoutes";
import { checkJwtConfig } from "./lib/jwt";
import { errorHandler, notFound } from "./middleware/errorMiddleware";

checkJwtConfig();
const app = express();
app.use(cors()); 
app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(process.cwd(), "public")));
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
app.use(notFound);
app.use(errorHandler);
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
