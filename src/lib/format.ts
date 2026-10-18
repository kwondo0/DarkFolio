import type { ProfileData, ProjectData } from "@/types/project";
import type { ProfileRecord, ProjectRecord } from "@/lib/models";

export function toProjectData(project: ProjectRecord & { _id: unknown }): ProjectData {
  return {
    _id: String(project._id),
    title: project.title,
    description: project.description,
    details: project.details,
    techStack: project.techStack,
    githubUrl: project.githubUrl,
    deployUrl: project.deployUrl,
    imageUrl: project.imageUrl,
    startDate: project.startDate,
    endDate: project.endDate,
    featured: project.featured,
    isPublished: project.isPublished,
    createdAt: project.createdAt?.toISOString() ?? "",
    updatedAt: project.updatedAt?.toISOString() ?? "",
  };
}

export function toProfileData(profile: ProfileRecord): ProfileData {
  return {
    name: profile.name,
    headline: profile.headline,
    bio: profile.bio,
    skills: profile.skills,
    githubUrl: profile.githubUrl,
    email: profile.email,
  };
}

export function formatProjectPeriod(startDate?: string, endDate?: string) {
  if (!startDate && !endDate) return "기간 미정";
  const start = startDate || "진행 중";
  const end = endDate || "진행 중";
  return `${start} — ${end}`;
}
