import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { buildGrowingPrompts } from "@/prompts/agents";
import type { Project } from "@/lib/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function safeParseJSON(text: string): unknown {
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

    const prompts = buildGrowingPrompts(project);

    const [portfolioMsg, linkedinMsg, devtoMsg] = await Promise.all([
      anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 4096,
        system: prompts.portfolioCase.system,
        messages: [{ role: "user", content: prompts.portfolioCase.user }],
      }),
      anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 1024,
        system: prompts.linkedinPost.system,
        messages: [{ role: "user", content: prompts.linkedinPost.user }],
      }),
      anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 1024,
        system: prompts.devToPost.system,
        messages: [{ role: "user", content: prompts.devToPost.user }],
      }),
    ]);

    const getText = (msg: Anthropic.Message) =>
      msg.content[0].type === "text" ? msg.content[0].text : "";

    const portfolioData = safeParseJSON(getText(portfolioMsg)) as {
      title?: string;
      summary?: string;
      markdownContent?: string;
    };
    const devtoData = safeParseJSON(getText(devtoMsg));

    return Response.json({
      success: true,
      portfolio: portfolioData,
      linkedin: getText(linkedinMsg),
      devto: devtoData,
    });
  } catch (error) {
    console.error("[API/ai/grow]", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro desconhecido" },
      { status: 500 }
    );
  }
}
