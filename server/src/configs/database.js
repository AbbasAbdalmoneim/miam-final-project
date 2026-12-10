import mongoose from "mongoose";

// Reuse one connection between requests (important on serverless hosting)
let connection = null;

export const connectDB = async () => {
  if (connection) return connection;
  connection = mongoose.connect(process.env.DATABASE_URL).then((m) => {
    console.log("MongoDB Connected Success...");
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
