import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import connectDB from '@/lib/mongodb';
import Project from '@/models/Project';
import Deployment from '@/models/Deployment';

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

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { projectId, platform = 'vercel' } = await request.json();

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const project = await Project.findOne({
      _id: projectId,
      owner: userId
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const deployment = await Deployment.create({
      project: projectId,
      user: userId,
      status: 'pending',
      platform,
      logs: ['Deployment initiated...'],
      environment: {
        variables: {},
        secrets: {}
      },
      settings: {
        framework: 'nextjs',
        buildCommand: 'npm run build',
        outputDirectory: '.next',
        installCommand: 'npm install'
      }
    });

    setTimeout(async () => {
      try {
        await Deployment.findByIdAndUpdate(deployment._id, {
          status: 'building',
          $push: { logs: 'Building project...' }
        });

        await new Promise(resolve => setTimeout(resolve, 5000));

        const mockUrl = `https://${project.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.vercel.app`;

        await Deployment.findByIdAndUpdate(deployment._id, {
          status: 'deployed',
          url: mockUrl,
          buildId: `build_${Date.now()}`,
          lastDeployed: new Date(),
          $push: { logs: 'Deployment completed successfully!' }
        });

        await Project.findByIdAndUpdate(projectId, {
          'deployment.status': 'deployed',
          'deployment.url': mockUrl,
          'deployment.lastDeployed': new Date()
        });
      } catch (error) {
        await Deployment.findByIdAndUpdate(deployment._id, {
          status: 'failed',
          $push: { logs: `Deployment failed: ${error}` }
        });
      }
    }, 1000);

    return NextResponse.json({ 
      message: 'Deployment started',
      deploymentId: deployment._id 
    });
  } catch (error) {
    console.error('Deployment error:', error);
    return NextResponse.json(
      { error: 'Failed to start deployment' },
      { status: 500 }
    );
  }
}
