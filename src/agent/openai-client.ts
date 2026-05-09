import OpenAI from "openai";
import { z } from "zod";

const envSchema = z.object({
  OPENAI_API_KEY: z.string().min(1, "OPENAI_API_KEY is required."),
  OPENAI_BASE_URL: z.string().url().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini")
});

export class OpenAiTestClient {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(env: NodeJS.ProcessEnv = process.env) {
    const parsed = envSchema.parse({
      OPENAI_API_KEY: env.OPENAI_API_KEY,
      OPENAI_BASE_URL: env.OPENAI_BASE_URL || undefined,
      OPENAI_MODEL: env.OPENAI_MODEL || undefined
    });

    this.model = parsed.OPENAI_MODEL;
    this.client = new OpenAI({
      apiKey: parsed.OPENAI_API_KEY,
      baseURL: parsed.OPENAI_BASE_URL
    });
  }

  async generateTestCode(prompt: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You generate production-quality Jest tests for TypeScript projects. Return code only."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("OpenAI returned an empty response.");
    }

    return stripMarkdownCodeFence(content);
  }
}

function stripMarkdownCodeFence(content: string): string {
  const trimmed = content.trim();
  const match = trimmed.match(/^```(?:ts|typescript)?\s*([\s\S]*?)\s*```$/);
  return match ? match[1].trim() : trimmed;
}
