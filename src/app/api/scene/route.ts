import { z } from "zod";
import { MAX_QUESTION_LENGTH } from "@/config";
import { answerQuestion } from "@/lib/answer";

const body = z.object({
  question: z.string().trim().min(1, "Ask a question first.").max(MAX_QUESTION_LENGTH, `Keep it under ${MAX_QUESTION_LENGTH} characters.`),
});

/** The caller's IP, only ever hashed (src/lib/store/rateLimit.ts). */
function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "local";
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ error: "Send JSON: { \"question\": \"…\" }" }, { status: 400 });
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid question." }, { status: 400 });
  }
  const answer = await answerQuestion(parsed.data.question, clientIp(request));
  return Response.json(answer, { headers: { "Cache-Control": "no-store" } });
}
