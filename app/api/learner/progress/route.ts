import { NextResponse } from "next/server";
import { updateResourceProgress, LearnerAccessError } from "@/lib/learner/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || ![body.levelId, body.sectionId, body.resourceId].every((id) => typeof id === "string" && id.length > 0 && id.length <= 1500 && !id.includes("/"))) {
      return NextResponse.json({ error: "A valid level, section and resource are required." }, { status: 400 });
    }
    if (body.action !== "complete" && body.action !== "undo") return NextResponse.json({ error: "A valid progress action is required." }, { status: 400 });
    const result = await updateResourceProgress(request.headers.get("authorization"), body.levelId, body.sectionId, body.resourceId, body.action);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return NextResponse.json({ error: error instanceof LearnerAccessError ? error.message : error instanceof SyntaxError ? "Invalid request." : "Unable to save your progress. Please try again." }, { status: error instanceof LearnerAccessError ? error.status : error instanceof SyntaxError ? 400 : 500 });
  }
}
