import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/lib/models";
import { projectInputSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  try {
    await connectToDatabase();
    const isAdmin = await isAdminAuthenticated();
    const project = await Project.findOne({ _id: id, ...(isAdmin ? {} : { isPublished: true }) }).lean();
    if (!project) return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
    return NextResponse.json(project);
  } catch (error) {
    console.error("Unable to fetch project:", error);
    return NextResponse.json({ error: "프로젝트를 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
  }
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });

  try {
    const input = projectInputSchema.safeParse(await request.json());
    if (!input.success) {
      return NextResponse.json({ error: input.error.issues[0]?.message || "입력값을 확인해 주세요." }, { status: 400 });
    }
    await connectToDatabase();
    const project = await Project.findByIdAndUpdate(id, input.data, { new: true, runValidators: true });
    if (!project) return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
    }
    console.error("Unable to update project:", error);
    return NextResponse.json({ error: "프로젝트를 수정하지 못했습니다." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
  }
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });

  try {
    await connectToDatabase();
    const project = await Project.findByIdAndDelete(id);
    if (!project) return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to delete project:", error);
    return NextResponse.json({ error: "프로젝트를 삭제하지 못했습니다." }, { status: 500 });
  }
}
