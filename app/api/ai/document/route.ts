import Anthropic from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";
import { buildDocumentationPrompts } from "@/prompts/agents";
import type { Project } from "@/lib/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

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

    const prompts = buildDocumentationPrompts(project);

    const [readmeMsg, archMsg, decisionsMsg] = await Promise.all([
      anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 4096,
        system: prompts.readme.system,
        messages: [{ role: "user", content: prompts.readme.user }],
      }),
      anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 4096,
        system: prompts.architecture.system,
        messages: [{ role: "user", content: prompts.architecture.user }],
      }),
      anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 4096,
        system: prompts.decisions.system,
        messages: [{ role: "user", content: prompts.decisions.user }],
      }),
    ]);

    const getText = (msg: Anthropic.Message) =>
      msg.content[0].type === "text" ? msg.content[0].text : "";

    return Response.json({
      success: true,
      artifacts: {
        readme: getText(readmeMsg),
        architecture: getText(archMsg),
        decisions: getText(decisionsMsg),
      },
    });
  } catch (error) {
    console.error("[API/ai/document]", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Erro desconhecido" },
      { status: 500 }
    );
  }
}
