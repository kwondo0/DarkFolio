export interface ProjectData {
  _id: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface ProfileData {
  name: string;
  headline: string;
  bio: string;
  skills: string[];
  githubUrl: string;
  email: string;
}
