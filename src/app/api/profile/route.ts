import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Profile } from "@/lib/models";
import { profileInputSchema } from "@/lib/validation";

export async function GET() {
  try {
    await connectToDatabase();
    const profile = await Profile.findOne().lean();
    return NextResponse.json(profile);
  } catch (error) {
    console.error("Unable to fetch profile:", error);
    return NextResponse.json({ error: "프로필을 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
  }

  try {
    const input = profileInputSchema.safeParse(await request.json());
    if (!input.success) {
      return NextResponse.json({ error: input.error.issues[0]?.message || "입력값을 확인해 주세요." }, { status: 400 });
    }
    await connectToDatabase();
    await Profile.findOneAndUpdate({}, input.data, {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
    }
    console.error("Unable to save profile:", error);
    return NextResponse.json({ error: "프로필을 저장하지 못했습니다." }, { status: 500 });
  }
}
