import Link from "next/link";
import ObstacleGame from "@/components/ObstacleGame";
import ProjectCard from "@/components/ProjectCard";
import { connectToDatabase } from "@/lib/db";
import { Profile, Project } from "@/lib/models";
import { toProfileData, toProjectData } from "@/lib/format";
import type { ProfileData } from "@/types/project";

export const dynamic = "force-dynamic";

const placeholderProfile: ProfileData = {
  name: "Your Name",
  headline: "아이디어를 경험으로 만드는 개발자",
  bio: "안녕하세요. 사람들의 일상을 더 편리하게 만드는 웹 경험을 고민합니다. 끊임없이 배우고, 더 나은 답을 코드로 구현합니다.",
  skills: ["Next.js", "TypeScript", "React", "MongoDB", "Figma"],
  githubUrl: "",
  email: "",
};

export default async function HomePage() {
  await connectToDatabase();
  const [storedProfile, projects] = await Promise.all([
    Profile.findOne().lean(),
    Project.find({ isPublished: true }).sort({ featured: -1, createdAt: -1 }).lean(),
  ]);
  const profile = storedProfile ? toProfileData(storedProfile) : placeholderProfile;
  const visibleProjects = projects.map(toProjectData);

  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <span className="availability"><span /> OPEN TO OPPORTUNITIES</span>
          <p className="hero-kicker">HELLO, I&apos;M</p>
          <h1>{profile.name}<span className="accent">.</span><br /><span className="hero-outline">MAKING THE WEB</span><br />A BETTER PLACE<span className="accent">.</span></h1>
          <p className="hero-description">{profile.headline}.<br />사용자에게 의미 있는 경험을 설계하고 만듭니다.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">프로젝트 보기 <span>↓</span></a>
            <a className="button button-secondary" href="#contact">함께 이야기하기 <span>↗</span></a>
          </div>
          <div className="hero-socials">
            {profile.githubUrl && <a href={profile.githubUrl} rel="noreferrer" target="_blank">GITHUB ↗</a>}
            {profile.email && <a href={`mailto:${profile.email}`}>EMAIL ↗</a>}
            <span>SEOUL, KOREA · GMT+9</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-sphere"><span>D</span></div>
          <div className="hero-code"><span>const</span> ideas = <span className="code-purple">build</span>();<i /></div>
          <span className="hero-art-label">DESIGN / DEVELOP / DEPLOY</span>
          <span className="hero-coordinate">37°33&apos;59.1&quot;N<br />126°58&apos;41.2&quot;E</span>
        </div>
        <a className="scroll-cue" href="#about"><span /> SCROLL TO EXPLORE</a>
      </section>

      <section className="intro-section section-pad" id="about">
        <div className="container intro-grid">
          <div className="section-label"><span>01 / ABOUT</span><i /></div>
          <div className="intro-content">
            <p className="section-overline">A LITTLE ABOUT ME</p>
            <h2>{profile.bio}</h2>
            <div className="intro-bottom">
              <p>복잡한 문제를 단순하게 풀어내고, 작은 디테일까지 고민합니다. 배우는 것을 즐기며 더 좋은 결과를 위해 꾸준히 시도합니다.</p>
              <div className="affiliation"><span className="affiliation-mark">L</span><span><strong>LIKELION</strong><small>UNIVERSITY · COMMUNITY</small></span><span className="affiliation-caption">BUILD<br />YOUR IDEA</span></div>
            </div>
            <div className="skill-row">
              <span>TOOLS I USE</span>
              <div className="tag-list">{profile.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="projects-section section-pad" id="projects">
        <div className="container">
          <div className="section-topline"><div className="section-label"><span>02 / SELECTED WORK</span><i /></div><span className="section-count">{String(visibleProjects.length).padStart(2, "0")} PROJECTS</span></div>
          <div className="projects-title-row"><h2>작업물<span className="accent">.</span><br /><span>생각을 현실로.</span></h2><p>문제를 발견하고, 더 나은 경험을 만듭니다.<br />과정과 배움을 프로젝트에 담았습니다.</p></div>
          {visibleProjects.length ? (
            <div className="project-grid">{visibleProjects.map((project, index) => <ProjectCard index={index} key={project._id} project={project} />)}</div>
          ) : (
            <div className="empty-projects"><span>PROJECTS IN PROGRESS</span><p>첫 번째 이야기를 준비하고 있어요.<br />곧 이곳에서 프로젝트를 소개할게요.</p><Link href="/admin">관리자 로그인 ↗</Link></div>
          )}
          <div className="projects-bottom"><span>MORE WORK, MORE STORIES.</span><a href="#contact">프로젝트 제안하기 <span>↗</span></a></div>
        </div>
      </section>

      <ObstacleGame />

      <section className="contact-section section-pad" id="contact">
        <div className="container contact-inner">
          <div className="section-label"><span>04 / GET IN TOUCH</span><i /></div>
          <p className="section-overline">HAVE A GOOD IDEA?</p>
          <h2>함께 만들<br />멋진 것을 <span>기다립니다.</span></h2>
          <div className="contact-bottom"><p>새로운 기회, 협업, 혹은 가벼운 인사까지<br />언제든 편하게 연락해 주세요.</p><div className="contact-links">{profile.email ? <a href={`mailto:${profile.email}`}>{profile.email} <span>↗</span></a> : <Link href="/admin">연락처 등록하기 <span>↗</span></Link>}{profile.githubUrl && <a href={profile.githubUrl} rel="noreferrer" target="_blank">GitHub <span>↗</span></a>}</div></div>
          <div className="contact-decoration" aria-hidden="true">LET&apos;S<br />MAKE<br /><span>IT REAL.</span></div>
        </div>
      </section>
    </>
  );
}
