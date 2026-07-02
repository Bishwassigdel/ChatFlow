const env = require('../config/env');

const RESPONSES = [
  `# Welcome to ChatFlow ✨

I'm your premium AI assistant. Here's what I can help with:

- **Code generation** with syntax highlighting
- **Creative writing** and brainstorming
- **Data analysis** and summaries
- **Technical documentation**

\`\`\`typescript
const chat = new ChatFlow({
  theme: "premium",
  animations: true,
  performance: "60fps",
});

await chat.send("Build something amazing");
\`\`\`

> Every interaction is designed to feel smooth, intentional, and delightful.

What would you like to explore today?`,

  `Great question! Here's a structured approach:

## 1. Define the goal
Start with a clear outcome in mind.

## 2. Break it down
Split complex tasks into smaller steps.

## 3. Iterate quickly
Ship early, refine based on feedback.

---

*Pro tip:* Use \`⌘K\` to open the command palette for quick navigation.`,

  `I'd be happy to help with that! Based on your request, here are three creative directions:

1. **Minimal & elegant** — Clean typography, subtle motion, glass surfaces
2. **Bold & futuristic** — Aurora gradients, glowing accents, depth layers  
3. **Warm & approachable** — Soft colors, friendly micro-interactions

Each approach can be tailored to your brand. Which resonates most with your vision?`,
];

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateTitle(firstMessage) {
  const cleaned = firstMessage.trim().slice(0, 48);
  return cleaned.length < firstMessage.trim().length ? `${cleaned}…` : cleaned || 'New conversation';
}

async function generateResponse(prompt, model = 'gpt-4o') {
  if (env.openaiApiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model === 'gpt-4o' ? 'gpt-4o-mini' : 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 1024,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.choices?.[0]?.message?.content || RESPONSES[0];
      }
    } catch (err) {
      console.error('OpenAI error:', err.message);
    }
  }

  return RESPONSES[Math.abs(hashCode(prompt)) % RESPONSES.length] ?? RESPONSES[0];
}

async function* streamResponse(prompt, model = 'gpt-4o') {
  const full = await generateResponse(prompt, model);
  const words = full.split(/(\s+)/);
  for (const chunk of words) {
    await delay(12 + Math.random() * 28);
    yield chunk;
  }
}

module.exports = { generateResponse, streamResponse, generateTitle };
