import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { url, formats = ['markdown', 'html'] } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const response = await fetch('https://api.olostep.com/v1/scrapes', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OLOSTEP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url_to_scrape: url,
        formats,
        transformer: 'postlight',
        remove_images: false,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to scrape page');
    }

    const data = await response.json();
    return NextResponse.json({
      url: data.url_to_scrape,
      html_content: data.result?.html_content,
      markdown_content: data.result?.markdown_content,
      text_content: data.result?.text_content,
      title: data.result?.page_metadata?.title,
    });

  } catch (error) {
    console.error('Scrape API error:', error);
    return NextResponse.json(
      { error: `Failed to scrape page | ${error}` },
      { status: 500 }
    );
  }
}


