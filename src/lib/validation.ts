import { z } from "zod";

const optionalUrl = z.string().trim().refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}, "올바른 http:// 또는 https:// URL을 입력해 주세요.").default("");

const optionalDate = z.string().trim().max(10).refine((value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "올바른 날짜를 입력해 주세요.").default("");

export const projectInputSchema = z.object({
  title: z.string().trim().min(1, "프로젝트명을 입력해 주세요.").max(100),
  description: z.string().trim().min(1, "프로젝트 설명을 입력해 주세요.").max(300),
  details: z.string().trim().max(5000).default(""),
  techStack: z.array(z.string().trim().min(1).max(40)).max(20),
  githubUrl: optionalUrl,
  deployUrl: optionalUrl,
  imageUrl: optionalUrl,
  startDate: optionalDate,
  endDate: optionalDate,
  featured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
}).superRefine((project, context) => {
  if (project.startDate && project.endDate && project.endDate < project.startDate) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["endDate"],
      message: "종료일은 시작일보다 빠를 수 없습니다.",
    });
  }
});

export const profileInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(1).max(160),
  bio: z.string().trim().min(1).max(2000),
  skills: z.array(z.string().trim().min(1).max(40)).max(30),
  githubUrl: optionalUrl,
  email: z.string().trim().email().or(z.literal("")).default(""),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type ProfileInput = z.infer<typeof profileInputSchema>;
