import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { containsCrisisPhrase } from "./safety";
import { LANGUAGES } from "./types";

const companionInput = z.object({
  message: z.string().trim().min(2).max(500),
  language: z.enum(LANGUAGES),
});

export const askCompanion = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => companionInput.parse(input))
  .handler(async ({ data }) => {
    if (containsCrisisPhrase(data.message)) {
      return { kind: "crisis" as const };
    }
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const languageNames = { am: "Amharic", om: "Afaan Oromoo", ti: "Tigrinya", en: "English" };
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: `You are a calm, trauma-informed general information companion for Yenat Ekef in Ethiopia. Reply entirely in ${languageNames[data.language]}. Use at most four short sentences and simple everyday words. Never ask for a name, phone, address, trauma details, or identifying information. Do not diagnose or present general information as legal advice. Do not claim to contact anyone. If asked about emergency medical care after violence, say Ethiopian One-Stop Centers provide free medical care first, including within 72 hours. Encourage the person to choose only what feels safe. This is synthetic demo use.`,
        input: data.message,
        reasoning: { effort: "low" },
      });
      let answer = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") answer += event.delta;
      }
      if (!answer.trim()) return { kind: "unavailable" as const };
      return { kind: "answer" as const, answer: answer.trim() };
    } catch {
      return { kind: "unavailable" as const };
    }
  });
