
import { Router } from "express";
import rateLimit from "express-rate-limit";

import { protectAdmin } from "../middleware/authMiddleware";

import {
  submitContactMessage,
  getContactMessages,
  getContactMessageById,
  createContactMessage,
  updateContactMessage,
  deleteContactMessage,
} from "../controllers/contactController";

const router = Router();

// ========================================
// PUBLIC SUBMISSION RATE LIMIT
// ========================================

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact requests from this IP. Please try again later.",
  },
});

// ========================================
// PUBLIC ROUTE
// ========================================

router.post("/", submitLimiter, submitContactMessage);

// ========================================
// ADMIN ROUTES
// All routes below require admin authentication.
// ========================================

// List all contact messages
router.get("/", protectAdmin, getContactMessages);

// Create a manual contact entry
router.post("/manual", protectAdmin, createContactMessage);

// Update a contact entry
router.put("/:id", protectAdmin, updateContactMessage);

// Delete a contact entry
router.delete("/:id", protectAdmin, deleteContactMessage);

// Fetch one contact entry
router.get("/:id", protectAdmin, getContactMessageById);

export default router;
