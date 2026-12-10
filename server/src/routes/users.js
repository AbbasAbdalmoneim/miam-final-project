import { Router } from "express";
import User from "../models/user.js";
import verifyIsAdmin from "../middlewares/verifyIsAdmin.js";

const router = Router();


router.get("/", verifyIsAdmin, async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

export default router;
