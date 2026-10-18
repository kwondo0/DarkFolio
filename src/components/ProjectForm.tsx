"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ProjectData } from "@/types/project";

export default function ProjectForm({ project }: { project?: ProjectData }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") || ""),
      description: String(form.get("description") || ""),
      details: String(form.get("details") || ""),
      techStack: String(form.get("techStack") || "").split(",").map((item) => item.trim()).filter(Boolean),
      githubUrl: String(form.get("githubUrl") || ""),
      deployUrl: String(form.get("deployUrl") || ""),
      imageUrl: String(form.get("imageUrl") || ""),
      startDate: String(form.get("startDate") || ""),
      endDate: String(form.get("endDate") || ""),
      featured: form.get("featured") === "on",
      isPublished: form.get("isPublished") === "on",
    };

    try {
      const response = await fetch(project ? `/api/projects/${project._id}` : "/api/projects", {
        method: project ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "저장하지 못했습니다.");
      router.push("/admin");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "저장 중 오류가 발생했습니다.");
      setBusy(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field field-wide">프로젝트명<input name="title" required maxLength={100} defaultValue={project?.title} placeholder="예: 개인 포트폴리오" /></label>
        <label className="field field-wide">한 줄 소개<textarea name="description" required maxLength={300} rows={2} defaultValue={project?.description} placeholder="프로젝트를 간결하게 소개해 주세요." /></label>
        <label className="field field-wide">상세 설명<textarea name="details" maxLength={5000} rows={6} defaultValue={project?.details} placeholder="개발 배경, 주요 기능, 맡은 역할 등을 작성해 주세요." /></label>
        <label className="field field-wide">기술 스택 <span className="field-hint">쉼표로 구분</span><input name="techStack" defaultValue={project?.techStack.join(", ")} placeholder="Next.js, TypeScript, MongoDB" /></label>
        <label className="field">GitHub URL<input name="githubUrl" type="url" defaultValue={project?.githubUrl} placeholder="https://github.com/..." /></label>
        <label className="field">배포 URL<input name="deployUrl" type="url" defaultValue={project?.deployUrl} placeholder="https://..." /></label>
        <label className="field field-wide">대표 이미지 URL<input name="imageUrl" type="url" defaultValue={project?.imageUrl} placeholder="https://..." /></label>
        <label className="field">시작일<input name="startDate" type="date" defaultValue={project?.startDate} /></label>
        <label className="field">종료일<input name="endDate" type="date" defaultValue={project?.endDate} /></label>
      </div>
      <div className="check-row">
        <label className="check-field"><input name="featured" type="checkbox" defaultChecked={project?.featured} /> 메인에 강조</label>
        <label className="check-field"><input name="isPublished" type="checkbox" defaultChecked={project?.isPublished} /> 공개</label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-primary" disabled={busy} type="submit">{busy ? "저장 중..." : project ? "변경사항 저장 ↗" : "프로젝트 등록 ↗"}</button>
        <button className="button button-quiet" onClick={() => router.back()} type="button">취소</button>
      </div>
    </form>
  );
}
