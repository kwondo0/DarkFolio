import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ProjectForm from "@/components/ProjectForm";
import { isAdminAuthenticated } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { toProjectData } from "@/lib/format";
import { Project } from "@/lib/models";

type Props = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "프로젝트 수정" };

export default async function EditProjectPage({ params }: Props) {
  if (!(await isAdminAuthenticated())) redirect("/login");
  const { id } = await params;
  await connectToDatabase();
  let project;
  try {
    project = await Project.findById(id).lean();
  } catch (error) {
    if (error instanceof Error && error.name === "CastError") notFound();
    throw error;
  }
  if (!project) notFound();
  return <section className="admin-page container"><Link className="back-link" href="/admin">← 대시보드</Link><div className="editor-heading"><span className="eyebrow">PROJECTS / EDIT ENTRY</span><h1>프로젝트 수정<span className="accent">.</span></h1><p>프로젝트의 정보와 공개 상태를 관리합니다.</p></div><ProjectForm project={toProjectData(project)} /></section>;
}
