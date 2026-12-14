"use client"; // this page uses state, so it runs in the browser

import { useState } from "react";
import { Review } from "@/lib/types";
import FlagCard from "@/app/components/FlagCard/FlagCard";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Review | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setAnswer(null); // clear the previous answer

    try {
      // 1. Send the question to your route (POST, as JSON)
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      // 2. Get a reader to pull chunks out of the stream
      const reader = res.body!.getReader(); // `!` tells TS "body won't be null here"
      const decoder = new TextDecoder();
      let fullText = "";

      // 3. Keep pulling chunks until the stream says it's done
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        fullText += chunk;
      }

      const review: Review = JSON.parse(fullText);
      console.log("FULL ANSWER ", review);
      setAnswer(review);
      setQuestion("");
    } catch (err) {
      console.error("ERR!!! ", err);
      alert("OOPS, we have encountered a problem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1 style={{ fontWeight: "bold", fontSize: "1.5rem", marginBottom: "16px" }}>T&C Reviewer</h1>
      <div>
        <label htmlFor="textareaTC">Enter your Terms and Conditions text below:</label>
        <textarea
          id="textareaTC"
          name="textareaTC"
          rows={4}
          cols={50}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <br />
        <button onClick={handleSubmit} disabled={loading}>
          Send
        </button>
      </div>

      <div>
        {loading ? (
          <p>Model is answering...</p>
        ) : (
          <div>
            <p>{answer?.summary}</p>
            {answer?.flags.map((flag) => (
              <FlagCard flag={flag} key={flag.title} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
