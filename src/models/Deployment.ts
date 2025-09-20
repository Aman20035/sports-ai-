import mongoose, { Document, Schema } from 'mongoose';

export interface IDeployment extends Document {
  project: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  status: 'pending' | 'building' | 'deployed' | 'failed' | 'cancelled';
  platform: 'vercel' | 'netlify' | 'render';
  url?: string;
  buildId?: string;
  logs: string[];
  environment: {
    variables: Record<string, string>;
    secrets: Record<string, string>;
  };
  settings: {
    framework: string;
    buildCommand: string;
    outputDirectory: string;
    installCommand: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const DeploymentSchema = new Schema<IDeployment>({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'building', 'deployed', 'failed', 'cancelled'],
    default: 'pending',
  },
  platform: {
    type: String,
    enum: ['vercel', 'netlify', 'render'],
    default: 'vercel',
  },
  url: String,
  buildId: String,
  logs: [String],
  environment: {
    variables: Schema.Types.Mixed,
    secrets: Schema.Types.Mixed,
  },
  settings: {
    framework: {
      type: String,
      default: 'nextjs',
    },
    buildCommand: {
      type: String,
      default: 'npm run build',
    },
    outputDirectory: {
      type: String,
      default: '.next',
    },
    installCommand: {
      type: String,
      default: 'npm install',
    },
  },
}, {
  timestamps: true,
});

export default mongoose.models.Deployment || mongoose.model<IDeployment>('Deployment', DeploymentSchema);
