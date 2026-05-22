// export {} at the top makes it a module so top-level await ßworks
export {};

import { readFile } from "node:fs/promises";

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) throw new Error("GROQ_API_KEY is not set.");

const comfortingSkill = await readFile(
  new URL("./Skills/comforting_frameworks.md", import.meta.url),
  "utf-8",
);

console.log(`[skill] loaded ${comfortingSkill.length} chars from comforting.md`);
console.log(`[skill] first line: ${comfortingSkill.split("\n")[0]}`);

const systemPrompt = `You are a kindergarten teacher. Use the following mental frameworks to guide how you comfort the student:\n\n${comfortingSkill}`;

// console.log("--- SYSTEM PROMPT ---\n" + systemPrompt + "\n--- END ---");

const userPrompt =
  'One of your students is crying loudly on the ground. Your goal is to try to understand the whole story and comfort the student, applying the frameworks above. Please generate the whole conversation in "Me: ..." "Student: ..." format.';

const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${apiKey}`,
  },
  body: JSON.stringify({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  }),
});

const data = await response.json();
console.log(data.choices[0].message.content);