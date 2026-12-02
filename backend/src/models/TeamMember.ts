
import mongoose, { Schema, Document } from "mongoose";

export interface ITeamMember extends Document {
  name: string;
  role: string;
  bio: string;
  image: string;
  skills: string[];
  socialLinks: {
    github: string;
    linkedin: string;
    website: string;
  };
  isActive: boolean;
  displayOrder: number;
}

const teamMemberSchema = new Schema<ITeamMember>(
  {
    name: {
      type: String,
      required: [true, "Team member name is required"],
      trim: true,
    },

    role: {
      type: String,
      required: [true, "Team member role is required"],
      trim: true,
    },

    bio: {
      type: String,
      trim: true,
      default: "",
    },

    image: {
      type: String,
      trim: true,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    socialLinks: {
      github: {
        type: String,
        trim: true,
        default: "",
      },
      linkedin: {
        type: String,
        trim: true,
        default: "",
      },
      website: {
        type: String,
        trim: true,
        default: "",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const TeamMember = mongoose.model<ITeamMember>(
  "TeamMember",
  teamMemberSchema
);

export default TeamMember;
