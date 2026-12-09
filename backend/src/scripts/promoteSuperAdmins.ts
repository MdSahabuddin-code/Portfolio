
import dotenv from "dotenv";
import mongoose from "mongoose";
import Admin from "../models/Admin";

dotenv.config();

const promoteSuperAdmins = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing from environment variables.");
    }

    const configuredEmails = process.env.SUPER_ADMIN_EMAILS;

    if (!configuredEmails) {
      throw new Error("SUPER_ADMIN_EMAILS is missing from environment variables.");
    }

    const emails = [
      ...new Set(
        configuredEmails
          .split(",")
          .map((email) => email.trim().toLowerCase())
          .filter(Boolean)
      ),
    ];

    if (emails.length !== 2) {
      throw new Error(
        "Please provide exactly two different Super Admin email addresses."
      );
    }

    await mongoose.connect(mongoURI);

    console.log("Connected to MongoDB.");

    // Find both existing accounts.
    const admins = await Admin.find({
      email: { $in: emails },
    });

    if (admins.length !== 2) {
      const foundEmails = admins.map((admin) => admin.email);
      const missingEmails = emails.filter(
        (email) => !foundEmails.includes(email)
      );

      throw new Error(
        `The following admin accounts were not found: ${missingEmails.join(", ")}`
      );
    }

    // Do not automatically activate inactive accounts.
    const inactiveAdmins = admins.filter(
      (admin) => !admin.isActive
    );

    if (inactiveAdmins.length > 0) {
      throw new Error(
        `Inactive accounts cannot be promoted: ${inactiveAdmins
          .map((admin) => admin.email)
          .join(", ")}`
      );
    }

    // Promote both existing accounts.
    const result = await Admin.updateMany(
      {
        _id: { $in: admins.map((admin) => admin._id) },
        isActive: true,
      },
      {
        $set: {
          role: "super_admin",
          permissions: [],
        },
      }
    );

    if (result.matchedCount !== 2) {
      throw new Error(
        "Both accounts could not be verified during promotion. Please check the database."
      );
    }

    console.log("--------------------------------");
    console.log("Super Admin promotion successful.");

    admins.forEach((admin) => {
      console.log(`Promoted: ${admin.email}`);
    });

    console.log("--------------------------------");
  } catch (error) {
    console.error("Super Admin promotion failed:", error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

promoteSuperAdmins();
