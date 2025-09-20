import mongoose, { Document, Schema } from 'mongoose';

export interface IComponent extends Document {
  name: string;
  type: 'button' | 'input' | 'card' | 'modal' | 'navbar' | 'footer' | 'hero' | 'custom';
  category: 'ui' | 'layout' | 'form' | 'navigation' | 'data' | 'media';
  description: string;
  code: {
    html: string;
    css: string;
    javascript: string;
    react?: string;
  };
  props: {
    name: string;
    type: string;
    required: boolean;
    defaultValue?: any;
    description: string;
  }[];
  styles: {
    default: Record<string, any>;
    variants: Record<string, Record<string, any>>;
  };
  preview: string; 
  tags: string[];
  isPublic: boolean;
  author: mongoose.Types.ObjectId;
  downloads: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const ComponentSchema = new Schema<IComponent>({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['button', 'input', 'card', 'modal', 'navbar', 'footer', 'hero', 'custom'],
    required: true,
  },
  category: {
    type: String,
    enum: ['ui', 'layout', 'form', 'navigation', 'data', 'media'],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  code: {
    html: {
      type: String,
      required: true,
    },
    css: {
      type: String,
      required: true,
    },
    javascript: {
      type: String,
      required: true,
    },
    react: String,
  },
  props: [{
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    required: {
      type: Boolean,
      default: false,
    },
    defaultValue: Schema.Types.Mixed,
    description: {
      type: String,
      required: true,
    },
  }],
  styles: {
    default: Schema.Types.Mixed,
    variants: Schema.Types.Mixed,
  },
  preview: {
    type: String,
    required: true,
  },
  tags: [String],
  isPublic: {
    type: Boolean,
    default: false,
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  downloads: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Component || mongoose.model<IComponent>('Component', ComponentSchema);
