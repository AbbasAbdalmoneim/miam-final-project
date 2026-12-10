import verifyIsAdmin from "../middlewares/verifyIsAdmin.js";
import { Router } from "express";

import {
  createEvent,
  deleteEvent,
  getEvent,
  getEvents,
  updateEvent,
} from "../controllers/events.controllers.js";


const router = Router();

router.get("/:eventId", getEvent);
router.get("/", getEvents);
router.post("/", verifyIsAdmin, createEvent);
router.put("/:id", verifyIsAdmin, updateEvent);
router.delete("/:id", verifyIsAdmin, deleteEvent);

export default router;
