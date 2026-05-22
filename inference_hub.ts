export {};

import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const apiKey = process.env.INFERENCE_HUB_API_KEY;
if (!apiKey) throw new Error("INFERENCE_LAB_API_KEY is not set.");

const Effort = {
  Minimal: "minimal",
  Low: "low",
  Medium: "medium",
  High: "high",
} as const;
type Effort = (typeof Effort)[keyof typeof Effort];

type Prompt = {
  id: string;
  date?: string;
  model: string;
  temperature?: number;
  thinking?: boolean;
  effort?: Effort;
  skills?: string[];
  system_prompt: string;
  user_prompt: string;
  notes?: string;
};

const MODES = {
  story: "./test_prompts/story_prompts.jsonl",
  research: "./test_prompts/research_prompts.jsonl",
} as const;
type Mode = keyof typeof MODES;

const modeArg = process.argv[2];
if (!modeArg || !(modeArg in MODES)) {
  throw new Error(`[fail] mode must be one of: ${Object.keys(MODES).join(", ")}`);
}
const mode = modeArg as Mode;
const promptId = process.argv[3] ?? (mode === "story" ? "story_telling_001" : "r_001");

const dbPath = new URL(MODES[mode], import.meta.url);
const dbText = await readFile(dbPath, "utf-8");
const prompts: Prompt[] = dbText
  .split("\n")
  .filter((line: string) => line.trim().length > 0)
  .map((line: string) => JSON.parse(line) as Prompt);

const prompt = prompts.find((p) => p.id === promptId);
if (!prompt) throw new Error(`prompt id "${promptId}" not found in story_prompts.jsonl`);

console.log(`[prompt] using id=${prompt.id} model=${prompt.model}`);

// Automatically append skill contents after the system prompt.
let systemPrompt = prompt.system_prompt;
for (const skill of prompt.skills ?? []) {
  const skillText = await readFile(
    new URL(`./skills/${skill}`, import.meta.url),
    "utf-8",
  );
  systemPrompt += `\n\n${skillText}`;
  console.log(`[skill] loaded ${skillText.length} chars from ${skill}`);
}

const userPrompt = prompt.user_prompt;
const thinking = prompt.thinking ?? false;
const effort: Effort = prompt.effort ?? Effort.Medium;

const response = await fetch("https://inference-api.nvidia.com/v1/responses", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${apiKey}`,
    accept: "text/event-stream",
  },
  body: JSON.stringify({
    model: prompt.model,
    systemPrompt,
    input: userPrompt,
    stream: true,
    ...(prompt.temperature !== undefined && { temperature: prompt.temperature }),
    ...(thinking && { reasoning: { effort } }),
  }),
});

if (!response.ok || !response.body) {
  console.error(`[error] ${response.status} ${response.statusText}`);
  if (response.body) console.error(await response.text());
  process.exit(1);
  throw new Error("unreachable");
}

const outPath = `runs/${mode}/${prompt.id}.txt`;
const outUrl = new URL(`./${outPath}`, import.meta.url);
await mkdir(new URL(`./${dirname(outPath)}/`, import.meta.url), { recursive: true });
let outputBuf = "";

const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });

  const events = buffer.split("\n\n");
  buffer = events.pop() ?? "";

  for (const event of events) {
    for (const line of event.split("\n")) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const evt = JSON.parse(payload);
        if (evt.type === "response.output_text.delta" && evt.delta) {
          process.stdout.write(evt.delta);
          outputBuf += evt.delta;
        } else if (evt.type === "response.error") {
          console.error(`\n[stream error] ${JSON.stringify(evt)}`);
        }
      } catch {
        // ignore non-JSON keepalives
      }
    }
  }
}
process.stdout.write("\n");

await writeFile(outUrl, outputBuf);
console.log(`[output] saved ${outputBuf.length} chars to ${outPath}`);
