import { model, models, Schema, type Model } from "mongoose";

export type ProjectRecord = {
  title: string;
  description: string;
  details: string;
  techStack: string[];
  githubUrl: string;
  deployUrl: string;
  imageUrl: string;
  startDate: string;
  endDate: string;
  featured: boolean;
  isPublished: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

export type ProfileRecord = {
  name: string;
  headline: string;
  bio: string;
  skills: string[];
  githubUrl: string;
  email: string;
  createdAt?: Date;
  updatedAt?: Date;
};

const projectSchema = new Schema<ProjectRecord>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    details: { type: String, default: "", trim: true, maxlength: 5000 },
    techStack: { type: [String], default: [] },
    githubUrl: { type: String, default: "" },
    deployUrl: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const profileSchema = new Schema<ProfileRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    headline: { type: String, required: true, trim: true, maxlength: 160 },
    bio: { type: String, required: true, trim: true, maxlength: 2000 },
    skills: { type: [String], default: [] },
    githubUrl: { type: String, default: "" },
    email: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Project: Model<ProjectRecord> =
  (models.Project as Model<ProjectRecord> | undefined) ??
  model<ProjectRecord>("Project", projectSchema);
export const Profile: Model<ProfileRecord> =
  (models.Profile as Model<ProfileRecord> | undefined) ??
  model<ProfileRecord>("Profile", profileSchema);
