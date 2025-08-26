import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/users.routes.js";

const app = express();

app.use(cors({
    origin: process.env.CORS_Origin,
    credentials: true
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("Public"));
app.use(cookieParser());

// routes
app.use("/api/v1/users", userRouter);

export { app };
