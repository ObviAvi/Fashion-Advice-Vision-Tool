// app/api/analyze/route.ts
import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const MAX_IMAGES = 12;          // keep small
const MAX_TOTAL_BYTES = 20_000_000; // inline data limit guidance

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const images: string[] = body.images ?? [];

    if (!Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: 'No images provided' }, { status: 400 });
    }
    if (images.length > MAX_IMAGES) {
      return NextResponse.json({ error: `Too many images. Max ${MAX_IMAGES}` }, { status: 400 });
    }

    // quick total size check (approx)
    const totalBytes = images.reduce((s, b64) => s + Math.ceil((b64.length * 3) / 4), 0);
    if (totalBytes > MAX_TOTAL_BYTES) {
      return NextResponse.json({ error: 'Payload too large. Downsample images.' }, { status: 413 });
    }

    // --- Build prompt and contents per Gemini docs ---
    const promptText =
      `You are a fashion assistant. Analyze the images of a person rotating 360°. ` +
      `List clothing pieces, colors, apparent fit issues, and provide 3 short, concrete improvement suggestions. ` +
      `Use modern trends and take into account the person's age, demographic, and gender. ` +
      `Be specific and actionable. Format your advice as a markdown block with headings, lists, and short paragraphs.`;

    // contents: image parts followed by the prompt text part.
    const contents = [
      // push each inline image
      ...images.map((b64) => ({
        inlineData: {
          mimeType: 'image/png',
          data: b64,
        },
      })),
      // then the text prompt
      { text: promptText },
    ];

    // Initialize client. It will read GEMINI_API_KEY from env by default.
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // call the multimodal generateContent endpoint
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // choose model suitable for vision+text
      contents,
    });

    // response.text contains the model output per docs
    const advice = response.text ?? 'No text returned by model.';
    return NextResponse.json({ advice });
  } catch (err) {
    console.error('analyze route error', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
