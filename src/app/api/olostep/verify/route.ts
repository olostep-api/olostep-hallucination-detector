import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { claim } = await req.json();

    if (!claim) {
      return NextResponse.json({ error: 'Claim is required' }, { status: 400 });
    }

    const response = await fetch('https://api.olostep.com/v1/answers', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OLOSTEP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        task: `Fact-check this claim and provide sources: "${claim}". Is it true or false? Provide evidence.`,
        json_format: {
          type: 'object',
          properties: {
            assessment: { type: 'string', enum: ['True', 'False', 'Insufficient Information'] },
            evidence: { type: 'string' },
            sources: { type: 'array', items: { type: 'string' } },
          },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Olostep API error:', response.status, errorText);
      throw new Error(`Olostep API returned status ${response.status}`);
    }

    const data = await response.json();

    let result: any;
    if (data.result?.json_content) {
      result = typeof data.result.json_content === 'string'
        ? JSON.parse(data.result.json_content)
        : data.result.json_content;
    } else {
      result = {
        assessment: 'Insufficient Information',
        evidence: 'Could not retrieve verification data',
        sources: [],
      };
    }

    return NextResponse.json({
      results: [
        {
          text: result.evidence || 'No evidence found',
          url: result.sources?.[0] || '',
          assessment: result.assessment,
        },
      ],
    });
  } catch (error) {
    console.error('Verify API error:', error);
    return NextResponse.json(
      { error: `Failed to verify claim | ${error}` },
      { status: 500 }
    );
  }
}


