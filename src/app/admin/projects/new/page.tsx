import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ProjectForm from "@/components/ProjectForm";
import { isAdminAuthenticated } from "@/lib/auth";

export const metadata: Metadata = { title: "프로젝트 등록" };

export default async function NewProjectPage() {
  if (!(await isAdminAuthenticated())) redirect("/login");
  return <section className="admin-page container"><Link className="back-link" href="/admin">← 대시보드</Link><div className="editor-heading"><span className="eyebrow">PROJECTS / NEW ENTRY</span><h1>새 프로젝트<span className="accent">.</span></h1><p>포트폴리오에 소개할 작업을 등록합니다.</p></div><ProjectForm /></section>;
}
