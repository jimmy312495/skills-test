# Running the scripts

Requires Node 20.6+ (for `--env-file`) and Node 22.6+ (for `--experimental-strip-types`).

Check: `node -v`

## Setup

Put your keys in `.env` in this folder:

```
GOOGLE_API_KEY=your-google-key
GROQ_API_KEY=your-groq-key
INFERENCE_HUB_API_KEY=your-inference-hub-key
```

## Run

```sh
node --env-file=.env --experimental-strip-types google.ts
node --env-file=.env --experimental-strip-types grok.ts

# inference_hub.ts takes a mode (story|research) and optional prompt id
node --env-file=.env --experimental-strip-types inference_hub.ts story
node --env-file=.env --experimental-strip-types inference_hub.ts story story_telling_001
node --env-file=.env --experimental-strip-types inference_hub.ts research r_001
```

`--env-file` loads `.env` into `process.env`. `--experimental-strip-types` lets Node execute TypeScript directly without a compile step.
