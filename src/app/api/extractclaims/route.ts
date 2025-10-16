import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { content } = await req.json();
    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${process.env.GOOGLE_GENERATIVE_AI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract claims from text. Return ONLY valid JSON array:
[{"claim": "text", "original_text": "text"}]

Text: ${content}`
            }]
          }],
          generationConfig: { temperature: 0.1 }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    if (!text) {
      console.error('Empty Gemini response');
      return NextResponse.json({ error: 'Empty response from AI' }, { status: 500 });
    }

    // clean response
    let cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/gi, '')
      .trim();

    const match = cleaned.match(/\[[\s\S]*\]/);
    if (!match) {
      console.error('No JSON array found');
      return NextResponse.json({ error: 'Invalid response format' }, { status: 500 });
    }

    const claims = JSON.parse(match[0]);
    return NextResponse.json({ claims });

  } catch (error: any) {
    console.error('Extract claims error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}