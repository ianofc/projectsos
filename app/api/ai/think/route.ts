import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { buildThinkingPrompts } from "@/prompts/agents";
import type { Project } from "@/lib/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function safeParseJSON(text: string): unknown {
  // Strip markdown code fences if present
  const cleaned = text.replace(/^```(?:json)?\n?/m, "").replace(/\n?```$/m, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return { raw: text };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { project: Project };
    const { project } = body;

    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json(
        { error: "ANTHROPIC_API_KEY não configurada em .env.local" },
        { status: 500 }
      );
    }

    const prompts = buildThinkingPrompts(project);
    const agents = ["strategist", "researcher", "critic", "architect", "planner"] as const;

    const results: Record<string, unknown> = {};

    for (const agent of agents) {
      const prompt = prompts[agent];
      const message = await anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 2048,
        system: prompt.system,
        messages: [{ role: "user", content: prompt.user }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      results[agent] = safeParseJSON(text);
    }

    return Response.json({ success: true, results });
  } catch (error) {
    console.error("[API/ai/think]", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro desconhecido" },
      { status: 500 }
    );
  }
}
