import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DeleteProjectButton, LogoutButton } from "@/components/AdminActions";
import ProfileForm from "@/components/ProfileForm";
import { connectToDatabase } from "@/lib/db";
import { toProfileData, toProjectData } from "@/lib/format";
import { Profile, Project } from "@/lib/models";
import { isAdminAuthenticated } from "@/lib/auth";

export const metadata: Metadata = { title: "관리자 대시보드" };

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) redirect("/login");
  await connectToDatabase();
  const [projects, profile] = await Promise.all([
    Project.find({}).sort({ createdAt: -1 }).lean(),
    Profile.findOne().lean(),
  ]);
  const projectList = projects.map(toProjectData);
  const profileData = profile ? toProfileData(profile) : null;
  const published = projectList.filter((project) => project.isPublished).length;

  return (
    <section className="admin-page container">
      <div className="admin-top"><div><span className="eyebrow">DARKFOLIO / CONTROL ROOM</span><h1>관리자<span className="accent">.</span></h1><p>포트폴리오의 콘텐츠를 관리합니다.</p></div><LogoutButton /></div>
      <div className="admin-stats"><div><span>전체 프로젝트</span><strong>{String(projectList.length).padStart(2, "0")}</strong></div><div><span>공개 프로젝트</span><strong>{String(published).padStart(2, "0")}</strong></div><div><span>프로필</span><strong>{profileData ? "완료" : "설정 필요"}</strong></div></div>
      <section className="admin-section">
        <div className="admin-section-heading"><div><span className="eyebrow">01 / PROJECTS</span><h2>프로젝트 관리</h2></div><Link className="button button-primary" href="/admin/projects/new">새 프로젝트 추가 <span>＋</span></Link></div>
        {projectList.length ? (
          <div className="admin-project-list">
            {projectList.map((project) => (
              <div className="admin-project-row" key={project._id}>
                <div className="admin-project-info"><span className={`status-dot ${project.isPublished ? "status-live" : ""}`} /><div><strong>{project.title}</strong><span>{project.techStack.join(" · ") || "기술 스택 미등록"}</span></div></div>
                <span className={`status-label ${project.isPublished ? "label-live" : ""}`}>{project.isPublished ? "공개" : "비공개"}</span>
                <div className="row-actions"><Link href={`/admin/projects/${project._id}/edit`}>수정</Link><DeleteProjectButton project={project} /></div>
              </div>
            ))}
          </div>
        ) : <div className="admin-empty">아직 프로젝트가 없습니다. 첫 프로젝트를 등록해 보세요.</div>}
      </section>
      <section className="admin-section profile-admin-section">
        <div className="admin-section-heading"><div><span className="eyebrow">02 / PROFILE</span><h2>프로필 관리</h2></div></div>
        <ProfileForm profile={profileData} />
      </section>
    </section>
  );
}
