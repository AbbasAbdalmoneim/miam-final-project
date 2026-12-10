import mongoose from "mongoose";
import { ensureDemoData } from "../utils/demoData.js";

// Reuse one connection between requests (important on serverless hosting)
let connection = null;

export const connectDB = async () => {
  if (connection) return connection;
  connection = mongoose.connect(process.env.DATABASE_URL).then(async (m) => {
    console.log("MongoDB Connected Success...");
    // Make sure the demo accounts and events exist (skips anything already there)
    await ensureDemoData().catch((err) => console.error("Demo data:", err.message));
    return m;
  });
  try {
    return await connection;
  } catch (err) {
    connection = null;
    console.error(err.message);
    throw err;
  }
};
