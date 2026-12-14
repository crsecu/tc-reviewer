import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY automatically

const SYSTEM_PROMPT = `You are a consumer-rights analyst who explains Terms & Conditions
in plain language for non-lawyers.

Summarize the agreement the user pastes in 2–3 sentences. Then list the clauses
that most affect the user, ordered by importance, with one sentence each on why
they matter.

Pay special attention to data sharing, auto-renewal, cancellation, arbitration,
and liability limits. Do not give legal advice.`;

const REVIEW_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    flags: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          severity: { type: "string", enum: ["high", "medium", "low"] },
          explanation: { type: "string" },
          quote: { type: "string" },
        },
        required: ["title", "severity", "explanation", "quote"],
        additionalProperties: false,
      },
    },
  },
  required: ["summary", "flags"],
  additionalProperties: false,
};

export async function POST(request: Request) {
  const { question } = await request.json();
  const encoder = new TextEncoder();

  const body = new ReadableStream({
    async start(controller) {
      try {
        const stream = client.messages
          .stream({
            model: "claude-haiku-5-5",
            max_tokens: 16000,
            messages: [{ role: "user", content: question }],
            system: SYSTEM_PROMPT,
            output_config: { format: { type: "json_schema", schema: REVIEW_SCHEMA } },
          })
          .on("text", (text) => {
            controller.enqueue(encoder.encode(text));
          });

        const finalMessage = await stream.finalMessage();
        console.log("stopReason ", finalMessage.stop_reason, "usage ", finalMessage.usage);

        controller.close();
      } catch (err) {
        console.error(err);
        controller.error(err);
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff", // helps the browser show chunks right away
    },
  });
}
