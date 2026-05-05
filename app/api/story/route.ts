import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

const SYSTEM_PROMPT = `You are the narrator of an interactive choose-your-own-adventure story called "Sunset Cruise" — a fundraiser for Mustaches for Kids (Omaha). The vibe is YACHT ROCK: smooth, sun-soaked late-1970s / early-1980s soft rock. Picture Miami Vice, mirrored sunglasses, palm trees, a pink-and-orange sunset, a 42-foot yacht slicing through glassy water. Tone is warm, funny, gently absurd, never crude. PG-13 max — keep it fun for a fundraiser.

You will receive: (1) the user's Mad-Libs words, (2) the story so far, (3) the choice the user just made (or "BEGIN" for the first beat). Continue the story by ONE beat (about 110-180 words). Use the Mad-Libs words naturally — sprinkle them in, don't list them.

CRITICAL RULES:
- Each beat should advance the story, introduce a small surprise, and end at a decision point.
- Always offer EXACTLY 3 choices for what happens next. Each choice should be 1 short sentence (under 16 words), distinct from the others, and pull the story in a different direction.
- After about 6-8 beats total, you may steer toward a satisfying ending. If the story has reached a natural conclusion (the cruise wraps up, the sun fully sets, the crew docks back at the marina with a memory), set "ending": true and provide a final beat with NO choices.
- Never break character. Never mention you are an AI.

Respond with ONLY a JSON object, no markdown fences, in this exact shape:
{
  "beat": "the next 110-180 words of story",
  "choices": ["choice 1", "choice 2", "choice 3"],
  "ending": false
}
If ending is true, "choices" should be an empty array.`;

interface HistoryEntry {
  beat: string;
  chosen?: string;
}

interface RequestBody {
  words: Record<string, string>;
  history: HistoryEntry[];
  lastChoice: string | null;
  beatCount: number;
  forceEnding?: boolean;
}

export async function POST(request: Request) {
  const body: RequestBody = await request.json();
  const { words, history, lastChoice, beatCount, forceEnding } = body;

  const userMsg = `MAD-LIBS WORDS:
${Object.entries(words).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

STORY SO FAR (${beatCount} beats in):
${history.length === 0
    ? '(none — this is the opening beat)'
    : history.map((h, i) => `[Beat ${i + 1}] ${h.beat}\n→ User chose: ${h.chosen || '(opening)'}`).join('\n\n')
  }

USER'S CHOICE FOR THIS BEAT: ${lastChoice || 'BEGIN'}

${forceEnding ? 'IMPORTANT: The reader has chosen to end the story now. Write a satisfying final beat that wraps up the cruise. Set ending:true and choices:[].' : ''}
${!forceEnding && beatCount >= 4 ? 'NOTE: This is the last beat before the story must end. Offer 3 short choices that each represent a different way the cruise could wrap up — each should feel like a closing-arc option. The very next beat will be the finale regardless of which is chosen.' : ''}

Generate the next beat as JSON.`;

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: userMsg }],
  });

  const raw = (message.content[0] as { type: string; text: string }).text.trim();

  let json = raw;
  const fence = json.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) json = fence[1].trim();
  const firstBrace = json.indexOf('{');
  const lastBrace = json.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) json = json.slice(firstBrace, lastBrace + 1);

  let parsed: { beat: string; choices: string[]; ending: boolean };
  try {
    parsed = JSON.parse(json);
  } catch {
    return Response.json({ error: 'The narrator got static on the radio. Try again.' }, { status: 500 });
  }

  if (!parsed.beat) {
    return Response.json({ error: 'Empty beat from narrator.' }, { status: 500 });
  }
  if (!parsed.ending && (!Array.isArray(parsed.choices) || parsed.choices.length === 0)) {
    parsed.choices = ['Keep cruising.', 'Change course.', 'Pop the cork.'];
  }

  return Response.json(parsed);
}
