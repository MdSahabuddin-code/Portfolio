
import { Request, Response } from "express";
import mongoose from "mongoose";

import ContactMessage from "../models/ContactMessage";
import { sendContactNotification } from "../services/contactMailer";

// ========================================
// HELPERS
// ========================================

const getContactMessageId = (req: Request): string | undefined => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

// Website enquiries: email is mandatory.
const isValidContactDetails = (
  name: unknown,
  email: unknown,
  phone: unknown,
  message: unknown
): boolean => {
  return (
    typeof name === "string" &&
    !!name.trim() &&
    name.trim().length <= 100 &&
    typeof email === "string" &&
    !!email.trim() &&
    email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    (phone === undefined ||
      phone === null ||
      phone === "" ||
      (typeof phone === "string" &&
        phone.trim().length <= 20 &&
        /^[0-9+\-\s()]*$/.test(phone.trim()))) &&
    typeof message === "string" &&
    message.trim().length >= 5 &&
    message.trim().length <= 1000
  );
};

// Manual enquiries: email or phone is required.
const isValidManualContactDetails = (
  name: unknown,
  email: unknown,
  phone: unknown,
  message: unknown
): boolean => {
  const validName =
    typeof name === "string" &&
    !!name.trim() &&
    name.trim().length <= 100;

  const validEmail =
    email === undefined ||
    email === null ||
    email === "" ||
    (typeof email === "string" &&
      email.trim().length <= 254 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

  const validPhone =
    phone === undefined ||
    phone === null ||
    phone === "" ||
    (typeof phone === "string" &&
      phone.trim().length <= 20 &&
      /^[0-9+\-\s()]+$/.test(phone.trim()));

  const hasContactMethod =
    (typeof email === "string" && !!email.trim()) ||
    (typeof phone === "string" && !!phone.trim());

  const validMessage =
    typeof message === "string" &&
    message.trim().length >= 5 &&
    message.trim().length <= 1000;

  return (
    validName &&
    validEmail &&
    validPhone &&
    hasContactMethod &&
    validMessage
  );
};

// ========================================
// POST: SUBMIT CONTACT MESSAGE (PUBLIC)
// POST /api/contact
// ========================================

export const submitContactMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!isValidContactDetails(name, email, phone, message)) {
      res.status(400).json({
        success: false,
        message:
          "Please provide valid contact details and a message between 5 and 1000 characters.",
      });
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone =
      typeof phone === "string" && phone.trim()
        ? phone.trim()
        : null;
    const trimmedMessage = message.trim();

    const ipAddress = req.ip || null;
    const userAgent = req.headers["user-agent"] || null;
    const submittedAt = new Date();

    // Save enquiry first. Email failure must not lose the enquiry.
    const contactMessage = await ContactMessage.create({
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      message: trimmedMessage,
      ipAddress,
      userAgent,
      submittedAt,
      status: "new",
      source: "website",
    });

    // Send notification email.
    const emailSent = await sendContactNotification({
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      message: trimmedMessage,
      ipAddress,
      submittedAt,
    });

    if (emailSent) {
      contactMessage.emailNotificationSent = true;
      await contactMessage.save();
    }

    res.status(201).json({
      success: true,
      message: emailSent
        ? "Thank you for reaching out! Your message has been received and our team has been notified."
        : "Your message has been saved. Email notification could not be sent.",
      data: contactMessage,
    });
  } catch (error) {
    console.error("Submit contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to submit your message",
    });
  }
};

// ========================================
// GET: FETCH CONTACT MESSAGES (ADMIN)
// GET /api/contact
// ========================================

export const getContactMessages = async (
  req: Request,
  res: Response
) => {
  try {
    const parseQueryNumber = (
      value: unknown,
      fallback: number
    ): number => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? Math.floor(parsed) : fallback;
    };

    const page = Math.max(
      parseQueryNumber(req.query.page, 1),
      1
    );

    const limit = Math.min(
      Math.max(parseQueryNumber(req.query.limit, 20), 1),
      100
    );

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      ContactMessage.find()
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit),

      ContactMessage.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      count: messages.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: messages,
    });
  } catch (error) {
    console.error("Get contact messages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch contact messages",
    });
  }
};

// ========================================
// GET: FETCH SINGLE CONTACT MESSAGE (ADMIN)
// GET /api/contact/:id
// ========================================

export const getContactMessageById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getContactMessageId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Valid contact message ID is required",
      });
      return;
    }

    const contactMessage = await ContactMessage.findById(id);

    if (!contactMessage) {
      res.status(404).json({
        success: false,
        message: "Contact submission not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: contactMessage,
    });
  } catch (error) {
    console.error("Get contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch contact message",
    });
  }
};

// ========================================
// POST: CREATE MANUAL CONTACT (ADMIN)
// POST /api/contact/manual
// ========================================

export const createContactMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, email, phone, message, adminNote } = req.body;

    if (!isValidManualContactDetails(name, email, phone, message)) {
      res.status(400).json({
        success: false,
        message:
          "Please provide a valid name, message, and at least one valid contact method (email or phone).",
      });
      return;
    }

    if (
      adminNote !== undefined &&
      (typeof adminNote !== "string" ||
        adminNote.trim().length > 2000)
    ) {
      res.status(400).json({
        success: false,
        message: "Admin note cannot exceed 2000 characters.",
      });
      return;
    }

    const contactMessage = await ContactMessage.create({
      name: name.trim(),
      email:
        typeof email === "string" && email.trim()
          ? email.trim().toLowerCase()
          : null,
      phone:
        typeof phone === "string" && phone.trim()
          ? phone.trim()
          : null,
      message: message.trim(),
      adminNote:
        typeof adminNote === "string" ? adminNote.trim() : "",
      source: "manual",
      status: "new",
      submittedAt: new Date(),
      emailNotificationSent: false,
    });

    res.status(201).json({
      success: true,
      message: "Contact entry created successfully.",
      data: contactMessage,
    });
  } catch (error) {
    console.error("Create manual contact error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create contact entry",
    });
  }
};

// ========================================
// PUT: UPDATE CONTACT MESSAGE (ADMIN)
// PUT /api/contact/:id
// ========================================

export const updateContactMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getContactMessageId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Valid contact message ID is required",
      });
      return;
    }

    const contactMessage = await ContactMessage.findById(id);

    if (!contactMessage) {
      res.status(404).json({
        success: false,
        message: "Contact submission not found",
      });
      return;
    }

    const {
      name,
      email,
      phone,
      message,
      adminNote,
      status,
    } = req.body;

    // Validate only the fields supplied for updating.
    if (
      name !== undefined &&
      (typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100)
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid name.",
      });
      return;
    }

    if (
      email !== undefined &&
      email !== null &&
      email !== "" &&
      (typeof email !== "string" ||
        !email.trim() ||
        email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    if (
      phone !== undefined &&
      phone !== null &&
      phone !== "" &&
      (typeof phone !== "string" ||
        phone.trim().length > 20 ||
        !/^[0-9+\-\s()]*$/.test(phone.trim()))
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid phone number.",
      });
      return;
    }

    if (
      message !== undefined &&
      (typeof message !== "string" ||
        message.trim().length < 5 ||
        message.trim().length > 1000)
    ) {
      res.status(400).json({
        success: false,
        message: "Message must be between 5 and 1000 characters.",
      });
      return;
    }

    if (
      adminNote !== undefined &&
      (typeof adminNote !== "string" ||
        adminNote.trim().length > 2000)
    ) {
      res.status(400).json({
        success: false,
        message: "Admin note cannot exceed 2000 characters.",
      });
      return;
    }

    if (
      status !== undefined &&
      !["new", "read", "responded"].includes(status)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid contact status.",
      });
      return;
    }

    if (name !== undefined) {
      contactMessage.name = name.trim();
    }

    if (email !== undefined) {
      contactMessage.email =
        typeof email === "string" && email.trim()
          ? email.trim().toLowerCase()
          : null;
    }

    if (phone !== undefined) {
      contactMessage.phone =
        typeof phone === "string" && phone.trim()
          ? phone.trim()
          : null;
    }

    if (message !== undefined) {
      contactMessage.message = message.trim();
    }

    if (adminNote !== undefined) {
      contactMessage.adminNote = adminNote.trim();
    }

    if (status !== undefined) {
      contactMessage.status = status;

      contactMessage.respondedAt =
        status === "responded"
          ? contactMessage.respondedAt || new Date()
          : null;
    }

    // An enquiry must retain at least one contact method.
    const hasEmail =
      typeof contactMessage.email === "string" &&
      !!contactMessage.email.trim();

    const hasPhone =
      typeof contactMessage.phone === "string" &&
      !!contactMessage.phone.trim();

    if (!hasEmail && !hasPhone) {
      res.status(400).json({
        success: false,
        message: "At least one contact method (email or phone) is required.",
      });
      return;
    }

    await contactMessage.save();

    res.status(200).json({
      success: true,
      message: "Contact entry updated successfully.",
      data: contactMessage,
    });
  } catch (error) {
    console.error("Update contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update contact entry",
    });
  }
};

// ========================================
// DELETE: CONTACT MESSAGE (ADMIN)
// DELETE /api/contact/:id
// ========================================

export const deleteContactMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getContactMessageId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Valid contact message ID is required",
      });
      return;
    }

    const contactMessage = await ContactMessage.findByIdAndDelete(id);

    if (!contactMessage) {
      res.status(404).json({
        success: false,
        message: "Contact submission not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Contact entry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete contact entry",
    });
  }
};
