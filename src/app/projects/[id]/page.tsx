import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/lib/models";
import { formatProjectPeriod, toProjectData } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  await connectToDatabase();
  const project = await Project.findOne({ _id: id, isPublished: true }).select("title description").lean();
  if (!project) return { title: "프로젝트를 찾을 수 없습니다" };
  return { title: project.title, description: project.description };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  await connectToDatabase();
  let project;
  try {
    project = await Project.findOne({ _id: id, isPublished: true }).lean();
  } catch (error) {
    if (error instanceof Error && error.name === "CastError") notFound();
    throw error;
  }
  if (!project) notFound();
  const data = toProjectData(project);

  return (
    <article className="detail-page container">
      <Link className="back-link" href="/#projects">← 모든 프로젝트</Link>
      <div className="detail-heading">
        <span className="eyebrow">SELECTED PROJECT / {data.startDate || "DARKFOLIO"}</span>
        <h1>{data.title}<span className="accent">.</span></h1>
        <p>{data.description}</p>
        <span className="detail-period">{formatProjectPeriod(data.startDate, data.endDate)}</span>
      </div>
      <div className="detail-cover">
        {data.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={`${data.title} 프로젝트`} src={data.imageUrl} />
        ) : <div className="detail-cover-art"><span>{data.title}</span><i>CASE STUDY / {data.startDate || "2025"}</i></div>}
      </div>
      <div className="detail-content">
        <aside><span className="eyebrow">TECH STACK</span><div className="tag-list">{data.techStack.map((tech) => <span className="tag" key={tech}>{tech}</span>)}</div><div className="detail-outlinks">{data.githubUrl && <a href={data.githubUrl} rel="noreferrer" target="_blank">GitHub 저장소 ↗</a>}{data.deployUrl && <a href={data.deployUrl} rel="noreferrer" target="_blank">서비스 바로가기 ↗</a>}</div></aside>
        <div className="detail-story"><span className="eyebrow">OVERVIEW</span><p>{data.details || data.description}</p></div>
      </div>
      <div className="detail-next"><span>THANKS FOR READING</span><Link href="/#projects">다른 프로젝트 보기 <span>↗</span></Link></div>
    </article>
  );
}
