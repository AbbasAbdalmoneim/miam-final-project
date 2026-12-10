import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import originOptions from "./configs/origins.js";
import indexRouter from "./routes/index.js";
import cookieParser from "cookie-parser";

import { connectDB } from "./configs/database.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors(originOptions));
app.use(express.json());
app.use(cookieParser());

// Make sure the database is connected before any API request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.get("/", (req, res) => {
  res.send("<h1>EventX API is running</h1>");
});
app.use("/api", indexRouter);

// Run a normal server locally; on Vercel the app is exported instead
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log("server is running on port ", PORT);
  });
}

export default app;
