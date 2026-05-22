export {};

const response = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
  {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": process.env.GOOGLE_API_KEY!,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: "Explain ZX-calculus in 3 sentences." }] }],
    }),
  },
);

const data = await response.json();
console.log(data.candidates[0].content.parts[0].text);
