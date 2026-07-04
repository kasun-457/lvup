const MODEL = "gemini-2.5-flash";
const MAX_DAY_XP = 150;

export const hasGeminiKey = () => Boolean(import.meta.env.VITE_GEMINI_API_KEY);

function buildPrompt({ text, date, skills, categories }) {
  const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const list = skills
    .map((s) => {
      const desc = s.description ? ` (${s.description})` : "";
      return `- id: ${s.id} | ${catName[s.categoryId] ?? "기타"} > ${s.name}${desc}`;
    })
    .join("\n");

  return `당신은 자기계발 RPG의 스탯 분석가입니다. 사용자가 쓴 하루 기록을 읽고, 아래 스탯 목록에서 성장한 스탯에 경험치(XP)를 부여하세요.

[규칙]
- 반드시 스탯 목록에 있는 id만 사용하세요.
- 스탯 하나당 XP는 1~100 사이의 정수입니다.
- 하루 전체 XP 합계는 ${MAX_DAY_XP}을 넘을 수 없습니다.
- 보통의 성실한 하루라면 합계 70~120 XP가 적당합니다. 아주 특별한 성취가 있는 날에만 그 이상을 주세요.
- 기록에 실제로 언급된 활동에만 XP를 주세요. 추측으로 주지 마세요.
- 부정적인 행동에는 XP를 주지 않되, 벌점도 없습니다.
- reason은 한국어 한 문장으로 간단히.
- summary는 하루를 요약하고 격려하는 한두 문장을, 게임 NPC처럼 밝고 친근한 말투로 쓰세요.

[스탯 목록]
${list}

[날짜]
${date}

[하루 기록]
${text}`;
}

export async function analyzeJournal({ text, date, skills, categories }) {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) {
    throw new Error("Gemini API 키가 없습니다. my-app/.env 파일에 VITE_GEMINI_API_KEY를 설정해주세요.");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: buildPrompt({ text, date, skills, categories }) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              summary: { type: "STRING" },
              awards: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    skillId: { type: "STRING" },
                    xp: { type: "INTEGER" },
                    reason: { type: "STRING" },
                  },
                  required: ["skillId", "xp", "reason"],
                },
              },
            },
            required: ["summary", "awards"],
          },
        },
      }),
    }
  );

  if (!res.ok) {
    if (res.status === 429) throw new Error("무료 사용량 한도를 초과했어요. 잠시 후 다시 시도해주세요.");
    if (res.status === 400 || res.status === 403) throw new Error("API 키가 올바르지 않아요. .env 파일을 확인해주세요.");
    throw new Error(`Gemini API 오류 (${res.status})`);
  }

  const json = await res.json();
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("AI 응답이 비어 있어요. 다시 시도해주세요.");

  const parsed = JSON.parse(raw);
  const validIds = new Set(skills.map((s) => s.id));
  let awards = (parsed.awards ?? [])
    .filter((a) => validIds.has(a.skillId))
    .map((a) => ({ ...a, xp: Math.max(1, Math.min(100, Math.round(a.xp))) }));

  const total = awards.reduce((sum, a) => sum + a.xp, 0);
  if (total > MAX_DAY_XP) {
    const ratio = MAX_DAY_XP / total;
    awards = awards.map((a) => ({ ...a, xp: Math.max(1, Math.round(a.xp * ratio)) }));
  }

  return { summary: parsed.summary ?? "", awards };
}
