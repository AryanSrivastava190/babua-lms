import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { courses: [] },
        { status: 200 }
      );
    }

    const { data, error } = await supabase
      .from("enrollments")
      .select("course_id")
      .eq("user_id", userId);

    if (error) {
      return NextResponse.json(
        { courses: [] },
        { status: 200 }
      );
    }

    return NextResponse.json({
      courses: data ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { courses: [] },
      { status: 200 }
    );
  }
}
