import mongoose, { Document, Schema } from 'mongoose';

export interface IProject extends Document {
  name: string;
  description: string;
  owner: mongoose.Types.ObjectId;
  collaborators: mongoose.Types.ObjectId[];
  status: 'draft' | 'published' | 'archived';
  type: 'website' | 'webapp' | 'api' | 'fullstack';
  tags: string[];
  frontend: {
    framework: 'react' | 'vue' | 'angular' | 'vanilla';
    components: any[];
    styles: {
      theme: string;
      colors: Record<string, string>;
      fonts: string[];
    };
    layout: any;
  };
  backend: {
    apis: any[];
    database: {
      collections: any[];
      relationships: any[];
    };
    authentication: {
      enabled: boolean;
      providers: string[];
    };
    businessLogic: any[];
  };
  deployment: {
    status: 'not-deployed' | 'deploying' | 'deployed' | 'failed';
    url?: string;
    vercelId?: string;
    lastDeployed?: Date;
  };
  settings: {
    public: boolean;
    allowCollaboration: boolean;
    autoDeploy: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  collaborators: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  type: {
    type: String,
    enum: ['website', 'webapp', 'api', 'fullstack'],
    required: true,
  },
  tags: [{
    type: String,
  }],
  frontend: {
    framework: {
      type: String,
      enum: ['react', 'vue', 'angular', 'vanilla'],
      default: 'react',
    },
    components: [Schema.Types.Mixed],
    styles: {
      theme: String,
      colors: Schema.Types.Mixed,
      fonts: [String],
    },
    layout: Schema.Types.Mixed,
  },
  backend: {
    apis: [Schema.Types.Mixed],
    database: {
      collections: [Schema.Types.Mixed],
      relationships: [Schema.Types.Mixed],
    },
    authentication: {
      enabled: {
        type: Boolean,
        default: false,
      },
      providers: [String],
    },
    businessLogic: [Schema.Types.Mixed],
  },
  deployment: {
    status: {
      type: String,
      enum: ['not-deployed', 'deploying', 'deployed', 'failed'],
      default: 'not-deployed',
    },
    url: String,
    vercelId: String,
    lastDeployed: Date,
  },
  settings: {
    public: {
      type: Boolean,
      default: false,
    },
    allowCollaboration: {
      type: Boolean,
      default: true,
    },
    autoDeploy: {
      type: Boolean,
      default: false,
    },
  },
}, {
  timestamps: true,
});

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
