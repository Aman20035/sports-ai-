import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectDB from '@/lib/mongodb';
import Project from '@/models/Project';

async function getUserIdFromToken(request: NextRequest): Promise<string | null> {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    return decoded.userId;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const projects = await Project.find({ 
      $or: [
        { owner: userId },
        { collaborators: userId }
      ]
    })
    .populate('owner', 'name email')
    .populate('collaborators', 'name email')
    .sort({ updatedAt: -1 });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Get projects error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      name,
      description,
      type,
      tags = [],
      frontend = {},
      backend = {},
      settings = {}
    } = await request.json();

    if (!name || !type) {
      return NextResponse.json(
        { error: 'Name and type are required' },
        { status: 400 }
      );
    }

    await connectDB();

    const project = await Project.create({
      name,
      description,
      type,
      tags,
      owner: userId,
      frontend: {
        framework: 'react',
        components: [],
        styles: {
          theme: 'default',
          colors: {},
          fonts: []
        },
        layout: {},
        ...frontend
      },
      backend: {
        apis: [],
        database: {
          collections: [],
          relationships: []
        },
        authentication: {
          enabled: false,
          providers: []
        },
        businessLogic: [],
        ...backend
      },
      settings: {
        public: false,
        allowCollaboration: true,
        autoDeploy: false,
        ...settings
      }
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error('Create project error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
