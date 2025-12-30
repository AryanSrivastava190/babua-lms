import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // For hackathon/demo:
    // we just pretend the reflection is saved
    return NextResponse.json(
      {
        success: true,
        message: "Reflection saved successfully",
        data: body,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to save reflection",
      },
      { status: 500 }
    );
  }
}
