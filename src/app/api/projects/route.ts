import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/lib/models";
import { projectInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await connectToDatabase();
    const isAdmin = await isAdminAuthenticated();
    const projects = await Project.find(isAdmin ? {} : { isPublished: true })
      .sort({ featured: -1, createdAt: -1 })
      .lean();
    return NextResponse.json(projects);
  } catch (error) {
    console.error("Unable to fetch projects:", error);
    return NextResponse.json({ error: "프로젝트를 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
  }

  try {
    const input = projectInputSchema.safeParse(await request.json());
    if (!input.success) {
      return NextResponse.json({ error: input.error.issues[0]?.message || "입력값을 확인해 주세요." }, { status: 400 });
    }
    await connectToDatabase();
    const project = await Project.create(input.data);
    return NextResponse.json({ _id: project._id.toString() }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
    }
    console.error("Unable to create project:", error);
    return NextResponse.json({ error: "프로젝트를 등록하지 못했습니다." }, { status: 500 });
  }
}
