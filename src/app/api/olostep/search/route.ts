import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { claim } = await req.json();
    if (!claim) {
      return NextResponse.json({ error: 'Claim is required' }, { status: 400 });
    }

    console.log(`🔍 Verifying: ${claim.slice(0, 80)}...`);

    const response = await fetch('https://api.olostep.com/v1/answers', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OLOSTEP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        task: `Is this claim true or false? "${claim}". Answer with just TRUE or FALSE and brief explanation.`
      }),
    });

    if (!response.ok) {
      throw new Error(`Olostep failed: ${response.status}`);
    }

    const data = await response.json();
    const jsonContent = data.result?.json_content || '{}';
    const parsed = typeof jsonContent === 'string' ? JSON.parse(jsonContent) : jsonContent;
    const resultText = parsed.result || '';
    const sources = data.sources || [];

    // determine if true or false
    const lowerResult = resultText.toLowerCase();
    let assessment = 'Insufficient Information';
    
    if (lowerResult.includes('true') && !lowerResult.includes('false')) {
      assessment = 'True';
    } else if (lowerResult.includes('false')) {
      assessment = 'False';
    }

    console.log(`✅ Assessment: ${assessment}`);

    return NextResponse.json({ 
      results: [{
        text: resultText.slice(0, 500),
        url: sources[0] || `https://www.google.com/search?q=${encodeURIComponent(claim)}`,
        assessment: assessment,
        all_sources: sources
      }]
    });

  } catch (error: any) {
    console.error('💥 Search error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}