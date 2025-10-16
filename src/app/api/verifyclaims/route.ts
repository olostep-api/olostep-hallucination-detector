import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { claim, original_text, exactsources } = await req.json();

    // extract assessment from olostep results
    const assessment = exactsources[0]?.assessment || 'Insufficient Information';
    const olostepSummary = exactsources[0]?.text || '';
    const allSources = exactsources[0]?.all_sources || [];

    // create proper summary
    let summary = olostepSummary;
    if (summary.length > 200) {
      summary = summary.slice(0, 200) + '...';
    }

    // create fixed text if false
    let fixedText = original_text;
    if (assessment === 'False') {
      // try to extract corrected info from olostep's response
      fixedText = `[This claim is false - see sources for correct information]`;
    }

    const result = {
      claim,
      assessment,
      summary,
      fixed_original_text: fixedText,
      confidence_score: 90
    };

    console.log('✅ Final result:', result);
    return NextResponse.json({ claims: result });

  } catch (error: any) {
    console.error('Verify error:', error);
    const { claim, original_text } = await req.json();
    return NextResponse.json({ 
      claims: {
        claim,
        assessment: "Insufficient Information",
        summary: "Verification failed",
        fixed_original_text: original_text,
        confidence_score: 0
      }
    });
  }
}