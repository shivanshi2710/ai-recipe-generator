import OpenAI from "openai";

import { NextResponse } from "next/server";

const groqApiKey = process.env.GROQ_API_KEY;
if (!groqApiKey) {
  throw new Error("Missing GROQ_API_KEY");
}

const openai = new OpenAI({
  apiKey: groqApiKey,
  baseURL: "https://api.groq.com/openai/v1",
});

export async function POST(request: Request) {
  const { ingredients } = await request.json();

  try {
    if (!ingredients || String(ingredients).trim().length === 0) {
      return NextResponse.json(
        { error: "Ingredients are required" },
        { status: 400 }
      );
    }

    const prompt = `Generate a detailed recipe using the following ingredients: ${ingredients}. Include the recipe name, ingredients, and step-by-step instructions.
        For each main ingredient, provide:
        1. Blinkit purchase link (format exactly as "Blinkit: [http://blinkit.com/s/?q=tomato]")
        You can also provide amazon, flipkart purchase link
        Place links after the recipe instructions, under a "Purchase Links:" heading.`;

    const response = await openai.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 700,
    });

    const recipe = response.choices?.[0]?.message?.content || "";

    return NextResponse.json({ recipe });
  } catch (error) {
    console.error("Error generating recipe:", error);
    return NextResponse.json(
      { error: "Failed to generate recipe" },
      { status: 500 }
    );
  }
}
