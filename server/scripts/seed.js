// Resets the demo accounts and sample events.
// Run from the server folder:  npm run seed   (needs DATABASE_URL in server/.env)
import dotenv from "dotenv";
import mongoose from "mongoose";
import { ensureDemoData } from "../src/utils/demoData.js";

dotenv.config();

const run = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Add it to server/.env first.");
  }
  await mongoose.connect(process.env.DATABASE_URL);
  await ensureDemoData({ reset: true });
  await mongoose.disconnect();
  console.log("Done");
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
