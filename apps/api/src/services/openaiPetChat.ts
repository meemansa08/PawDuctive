import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey?.trim()) {
    const err = new Error("Chat is not configured (missing OPENAI_API_KEY).");
    (err as Error & { status?: number }).status = 503;
    throw err;
  }
  return new OpenAI({ apiKey });
}

export async function generatePetChatReply(params: {
  systemPrompt: string;
  messages: ChatCompletionMessageParam[];
}): Promise<string> {
  const model = process.env.OPENAI_CHAT_MODEL?.trim() || "gpt-4o-mini";
  const client = getClient();

  const completion = await client.chat.completions.create({
    model,
    messages: [{ role: "system", content: params.systemPrompt }, ...params.messages],
    max_completion_tokens: 500,
    temperature: 0.85,
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) {
    const err = new Error("The assistant returned an empty reply. Try again.");
    (err as Error & { status?: number }).status = 502;
    throw err;
  }

  return text;
}
