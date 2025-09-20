import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { projectData, userId } = await request.json();

    if (!projectData || !userId) {
      return NextResponse.json({ error: 'Project data and user ID are required' }, { status: 400 });
    }

    // For now, we'll store projects in localStorage on the client side
    // In a real app, you'd save to MongoDB
    const project = {
      id: Date.now().toString(),
      userId,
      name: projectData.name || 'Untitled Project',
      html: projectData.html,
      editableElements: projectData.editableElements || [],
      prompt: projectData.prompt || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ 
      success: true, 
      project,
      message: 'Project saved successfully (client-side storage)'
    });

  } catch (error) {
    console.error('Save project error:', error);
    return NextResponse.json({ error: 'Failed to save project' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // For now, return empty array since we're using client-side storage
    // In a real app, you'd fetch from MongoDB
    return NextResponse.json({ 
      projects: [],
      message: 'Projects loaded from client-side storage'
    });

  } catch (error) {
    console.error('Load projects error:', error);
    return NextResponse.json({ error: 'Failed to load projects' }, { status: 500 });
  }
}
