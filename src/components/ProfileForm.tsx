"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ProfileData } from "@/types/project";

const emptyProfile: ProfileData = {
  name: "Your Name",
  headline: "아이디어를 경험으로 만드는 개발자",
  bio: "안녕하세요. 사람들의 일상을 더 편리하게 만드는 웹 경험을 고민합니다.",
  skills: ["Next.js", "TypeScript", "React", "MongoDB"],
  githubUrl: "",
  email: "",
};

export default function ProfileForm({ profile }: { profile: ProfileData | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const value = profile ?? emptyProfile;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          headline: form.get("headline"),
          bio: form.get("bio"),
          skills: String(form.get("skills") || "").split(",").map((item) => item.trim()).filter(Boolean),
          githubUrl: form.get("githubUrl"),
          email: form.get("email"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "프로필을 저장하지 못했습니다.");
      setMessage("프로필을 저장했습니다.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "오류가 발생했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-form profile-form" onSubmit={save}>
      <div className="form-grid">
        <label className="field">이름<input name="name" required maxLength={80} defaultValue={value.name} /></label>
        <label className="field">한 줄 소개<input name="headline" required maxLength={160} defaultValue={value.headline} /></label>
        <label className="field field-wide">자기소개<textarea name="bio" required maxLength={2000} rows={4} defaultValue={value.bio} /></label>
        <label className="field field-wide">기술 스택 <span className="field-hint">쉼표로 구분</span><input name="skills" defaultValue={value.skills.join(", ")} /></label>
        <label className="field">GitHub 프로필<input name="githubUrl" type="url" defaultValue={value.githubUrl} placeholder="https://github.com/..." /></label>
        <label className="field">이메일<input name="email" type="email" defaultValue={value.email} placeholder="hello@example.com" /></label>
      </div>
      {message && <p className={message.includes("저장했습니다") ? "form-success" : "form-error"} role="status">{message}</p>}
      <button className="button button-primary" disabled={busy} type="submit">{busy ? "저장 중..." : "프로필 저장 ↗"}</button>
    </form>
  );
}
