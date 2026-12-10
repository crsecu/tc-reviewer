import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY automatically

const SYSTEM_PROMPT = `You are a consumer-rights analyst who explains Terms & Conditions
in plain language for non-lawyers.

Summarize the agreement the user pastes in 2–3 sentences. Then list the clauses
that most affect the user, ordered by importance, with one sentence each on why
they matter.

Pay special attention to data sharing, auto-renewal, cancellation, arbitration,
and liability limits. Do not give legal advice.`;

export async function POST(request: Request) {
  const { question } = await request.json();
  const encoder = new TextEncoder();

  const body = new ReadableStream({
    async start(controller) {
      try {
        const stream = client.messages
          .stream({
            model: "claude-haiku-5-5",
            max_tokens: 4000,
            messages: [{ role: "user", content: question }],
            system: SYSTEM_PROMPT,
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
