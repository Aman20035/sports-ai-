import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { html, projectName } = await request.json();

    if (!html) {
      return NextResponse.json({ error: 'HTML content is required' }, { status: 400 });
    }

    // For demo purposes, we'll create a downloadable file
    // In a real app, you'd deploy to Vercel, Netlify, etc.
    const deployment = {
      id: Date.now().toString(),
      name: projectName || 'Untitled Website',
      url: `https://demo-deployment-${Date.now()}.vercel.app`,
      status: 'deployed',
      createdAt: new Date().toISOString(),
      html: html,
    };

    return NextResponse.json({ 
      success: true, 
      deployment,
      message: 'Website deployed successfully (demo mode)',
      downloadUrl: `data:text/html;charset=utf-8,${encodeURIComponent(html)}`
    });

  } catch (error) {
    console.error('Deployment error:', error);
    return NextResponse.json({ error: 'Failed to deploy website' }, { status: 500 });
  }
}
