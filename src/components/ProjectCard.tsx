import Link from "next/link";
import type { ProjectData } from "@/types/project";

export default function ProjectCard({ project, index = 0 }: { project: ProjectData; index?: number }) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <article className="project-card">
      <Link aria-label={`${project.title} 상세 보기`} className="project-visual" href={`/projects/${project._id}`}>
        {project.imageUrl ? (
          // User-provided remote URLs remain regular images to avoid unsafe remote image configuration.
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" loading="lazy" src={project.imageUrl} />
        ) : (
          <div className={`project-art project-art-${index % 3}`}>
            <span className="art-index">{number}</span>
            <span className="art-title">{project.title}</span>
            <span className="art-orbit" />
            <span className="art-corner">D / F</span>
          </div>
        )}
        <span className="project-open" aria-hidden="true">↗</span>
      </Link>
      <div className="project-meta">
        <div className="project-heading">
          <div>
            <span className="eyebrow">PROJECT {number}</span>
            <h3><Link href={`/projects/${project._id}`}>{project.title}</Link></h3>
          </div>
          <span className="project-date">{project.startDate || "2025"}</span>
        </div>
        <p className="project-description">{project.description}</p>
        <div className="tag-list">
          {project.techStack.slice(0, 4).map((tech) => <span className="tag" key={tech}>{tech}</span>)}
        </div>
        <div className="project-links">
          {project.githubUrl && <a href={project.githubUrl} rel="noreferrer" target="_blank">GitHub <span>↗</span></a>}
          {project.deployUrl && <a href={project.deployUrl} rel="noreferrer" target="_blank">Live demo <span>↗</span></a>}
          <Link href={`/projects/${project._id}`}>자세히 보기 <span>→</span></Link>
        </div>
      </div>
    </article>
  );
}
