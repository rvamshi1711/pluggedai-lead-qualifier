import { NextResponse } from "next/server";
import OpenAI from "openai";
import { Resend } from "resend";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { message, email, name, phone } = await request.json();
    console.log("Received data:", { message, email, name, phone });
    if (!message || !email) {
      return NextResponse.json(
        { error: "Message and email are required" },
        { status: 400 }
      );
    }
    // Call OpenAI to analyze the message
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
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    let leadData: any = {};
    try {
      leadData = JSON.parse(completion.choices[0].message.content || "{}");
      leadData.name = name;
      leadData.email = email;
      leadData.message = message;
      leadData.phone = phone;
    } catch (error) {
      console.error("Invalid OpenAI response format", error);
      return NextResponse.json({ error: "Failed to process OpenAI response" }, { status: 500 });
    }
    
    /*
    // Mock lead data for testing without OpenAI
    const leadData = {
      intent: "general_inquiry",
      confidence: 0.85,
      summary: "The user is interested in learning more about our services and pricing.",
      recommended_action: "Contact within 24 hours",
      name: name,
      email: email,
      message: message,
      phone: phone
    };
    */
    //console.log("Lead data:", leadData);
    // Sending confirmation email with plain HTML (fixing JSX issue)
    try{
      const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "We've received your request",
      html: `
        <div style="font-family: Arial, sans-serif;">
          <p style="font-size: 16px;">
            Hi ${name || 'there'},
          </p>
          <p style="font-size: 16px;">
            We have received your message. Your details are saved successfully.
          </p>
          <p style="font-size: 16px;">
            Someone from our team will reach out to you soon to assist with your query.
          </p>
          <p style="font-size: 16px;">
            Best regards,<br />AISOL Support Team
          </p>
        </div>
      `, 
    });
    await sendSlackNotification(leadData, name, email, message, phone);
    console.log("Email sent successfully:", response);
  }catch(error){
    console.error("Error sending email:", error);
  }

    return NextResponse.json(leadData);
  } catch (error) {
    console.error("Error qualifying lead:", error);
    return NextResponse.json({ error: "Failed to qualify lead" }, { status: 500 });
  }
}

async function sendSlackNotification(leadData:any, name: string, email: string, message: string, phone: string) {
  const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!slackWebhookUrl) {
    console.error("Slack webhook URL is not configured");
    return;
  }

  const slackMessage = {
    text: "New lead qualified",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Name:*
${name}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Phone:*
${phone}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Email:*
${email}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Message:*
${message}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Intent:*
${leadData.intent}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Confidence:*
${leadData.confidence}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Summary:*
${leadData.summary}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Recommended Action:*
${leadData.recommended_action}`,
        },
      },
    ],
  };

  try {
    const response = await fetch(slackWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(slackMessage),
    });

    if (!response.ok) {
      console.error("Error sending Slack notification:", response.statusText);
    }
  } catch (error) {
    console.error("Error sending Slack notification:", error);
  }
}