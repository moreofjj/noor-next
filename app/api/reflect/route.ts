import { NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

  const prompt = `
النص التالي هو لحظة إيمانية كتبها المستخدم:
"${text}"

أنت كاتب تأملات روحانية هادئة.
اكتب عبارة واحدة فقط بلغة عربية فصحى ناعمة مستوحاة من القرآن الكريم أو الحديث الصحيح،
تعبّر عن معنى قريب من النص، لكن لا تكرر نفس الجمل كل مرة.
يمكن أن تكون العبارة تذكيراً، دعاءً، أو جملة أدبية تفيض طمأنينة.
احرص أن تكون مختلفة في كل مرة حتى لو كان النص متشابهاً.
`;


    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 80,
    });

    const reply = completion.choices[0].message?.content?.trim() || "";

    return NextResponse.json({ quote: reply });
  } catch (error) {
    console.error("Reflect API error:", error);
    return NextResponse.json({ quote: "تذكّري أن الله معك دائمًا 🤍" });
  }
}
