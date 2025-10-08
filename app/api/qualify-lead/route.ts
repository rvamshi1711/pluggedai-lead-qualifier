import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const prompt = `
      Analyze the following user message from a business website's contact form.
      Based on the message, determine the user's intent, provide a confidence score for that intent,
      a brief summary of their request, and a recommended next action for the sales team.

      The user's message is:
      "${message}"

      Provide the output in a valid JSON format only, with the following structure:
      {
        "intent": "string (e.g., 'book_appointment', 'request_quote', 'general_inquiry', 'support_request')",
        "confidence": "number (a value between 0 and 1)",
        "summary": "string (a concise summary of the user's request). It should be 6 lines max",
        "recommended_action": "string (e.g., 'Contact within 24 hours', 'Schedule a demo', 'Provide pricing information')"
      }
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const leadData = JSON.parse(completion.choices[0].message.content || "{}");
    return NextResponse.json(leadData);
  } catch (error) {
    console.error("Error qualifying lead:", error);
    return NextResponse.json({ error: "Failed to qualify lead" }, { status: 500 });
  }
}

