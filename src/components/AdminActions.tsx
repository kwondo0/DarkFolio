"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProjectData } from "@/types/project";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("로그아웃하지 못했습니다.");
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "로그아웃하지 못했습니다.");
      setBusy(false);
    }
  }
  return <div className="logout-control">{error && <span className="form-error" role="alert">{error}</span>}<button className="button button-secondary" disabled={busy} onClick={logout} type="button">{busy ? "로그아웃 중..." : "로그아웃 ↗"}</button></div>;
}

export function DeleteProjectButton({ project }: { project: ProjectData }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (!window.confirm(`“${project.title}” 프로젝트를 삭제할까요? 이 작업은 되돌릴 수 없습니다.`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/projects/${project._id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "삭제하지 못했습니다.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "삭제 중 오류가 발생했습니다.");
      setBusy(false);
    }
  }
  return <span className="delete-cell">{error && <span className="form-error">{error}</span>}<button className="text-button danger-text" disabled={busy} onClick={remove} type="button">{busy ? "삭제 중..." : "삭제"}</button></span>;
}
