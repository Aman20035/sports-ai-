// Mock AI implementation for development without OpenAI API
const hasOpenAI = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here';

let openai: any = null;
if (hasOpenAI) {
  try {
    const OpenAI = require('openai').default;
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  } catch (error) {
    console.warn('OpenAI not available, using mock responses');
  }
}

export interface CodeGenerationRequest {
  type: 'component' | 'page' | 'api' | 'database' | 'fullstack';
  description: string;
  framework: 'react' | 'vue' | 'angular' | 'vanilla';
  tags: string[];
  existingCode?: string;
  requirements?: string;
}

export interface CodeGenerationResponse {
  code: {
    html: string;
    css: string;
    javascript: string;
    react?: string;
  };
  explanation: string;
  props?: Array<{
    name: string;
    type: string;
    required: boolean;
    defaultValue?: any;
    description: string;
  }>;
  dependencies?: string[];
}

export async function generateCode(request: CodeGenerationRequest): Promise<CodeGenerationResponse> {
  try {
    if (openai && hasOpenAI) {
      const prompt = buildPrompt(request);
      
      const completion = await openai.chat.completions.create({
        model: process.env.AI_MODEL || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert full-stack developer specializing in modern web development. 
            Generate clean, production-ready code that follows best practices and is optimized for performance.
            Always include proper TypeScript types, error handling, and responsive design.
            Use modern CSS features like Grid and Flexbox.
            Ensure accessibility standards are met.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
        max_tokens: 4000,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from AI');
      }

      return parseAIResponse(response, request.type);
    } else {
      // Mock code generation for development
      return getMockCodeResponse(request);
    }
  } catch (error) {
    console.error('AI Code Generation Error:', error);
    throw new Error('Failed to generate code. Please try again.');
  }
}

function getMockCodeResponse(request: CodeGenerationRequest): CodeGenerationResponse {
  const { type, description, framework } = request;
  
  switch (type) {
    case 'component':
      return {
        code: {
          html: `<div class="component">
  <h2>${description}</h2>
  <p>This is a sample component generated for your ${framework} application.</p>
  <button class="btn btn-primary">Click Me</button>
</div>`,
          css: `.component {
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.component h2 {
  color: #2d3748;
  margin-bottom: 1rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary {
  background: #3182ce;
  color: white;
}

.btn-primary:hover {
  background: #2c5aa0;
}`,
          javascript: `// Component functionality
document.addEventListener('DOMContentLoaded', function() {
  const buttons = document.querySelectorAll('.btn');
  
  buttons.forEach(button => {
    button.addEventListener('click', function() {
      console.log('Button clicked!');
      // Add your functionality here
    });
  });
});`,
          react: framework === 'react' ? `import React from 'react';

interface ComponentProps {
  title?: string;
  description?: string;
  onButtonClick?: () => void;
}

const Component: React.FC<ComponentProps> = ({ 
  title = '${description}', 
  description = 'This is a sample component generated for your React application.',
  onButtonClick 
}) => {
  return (
    <div className="component">
      <h2>{title}</h2>
      <p>{description}</p>
      <button 
        className="btn btn-primary"
        onClick={onButtonClick}
      >
        Click Me
      </button>
    </div>
  );
};

export default Component;` : undefined
        },
        explanation: `This is a sample ${type} component generated for your ${framework} application. It includes basic HTML structure, CSS styling, and JavaScript functionality.`,
        props: [
          {
            name: 'title',
            type: 'string',
            required: false,
            defaultValue: description,
            description: 'The title of the component'
          },
          {
            name: 'description',
            type: 'string',
            required: false,
            defaultValue: 'Component description',
            description: 'The description text'
          }
        ],
        dependencies: framework === 'react' ? ['react'] : []
      };
      
    case 'page':
      return {
        code: {
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${description}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="header">
    <nav class="nav">
      <div class="nav-brand">My App</div>
      <ul class="nav-links">
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  
  <main class="main">
    <section class="hero">
      <h1>${description}</h1>
      <p>Welcome to our amazing application!</p>
      <button class="btn btn-primary">Get Started</button>
    </section>
    
    <section class="features">
      <h2>Features</h2>
      <div class="feature-grid">
        <div class="feature-card">
          <h3>Feature 1</h3>
          <p>Description of feature 1</p>
        </div>
        <div class="feature-card">
          <h3>Feature 2</h3>
          <p>Description of feature 2</p>
        </div>
        <div class="feature-card">
          <h3>Feature 3</h3>
          <p>Description of feature 3</p>
        </div>
      </div>
    </section>
  </main>
  
  <footer class="footer">
    <p>&copy; 2024 My App. All rights reserved.</p>
  </footer>
  
  <script src="script.js"></script>
</body>
</html>`,
          css: `/* Reset and base styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: #333;
}

/* Header */
.header {
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.nav-brand {
  font-size: 1.5rem;
  font-weight: bold;
  color: #3182ce;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-links a {
  text-decoration: none;
  color: #333;
  font-weight: 500;
}

.nav-links a:hover {
  color: #3182ce;
}

/* Main content */
.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.hero {
  text-align: center;
  padding: 4rem 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  margin-bottom: 4rem;
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.hero p {
  font-size: 1.2rem;
  margin-bottom: 2rem;
}

/* Features */
.features {
  margin-bottom: 4rem;
}

.features h2 {
  text-align: center;
  margin-bottom: 3rem;
  font-size: 2.5rem;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  text-align: center;
}

.feature-card h3 {
  margin-bottom: 1rem;
  color: #3182ce;
}

/* Buttons */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  text-decoration: none;
  display: inline-block;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #3182ce;
  color: white;
}

.btn-primary:hover {
  background: #2c5aa0;
  transform: translateY(-2px);
}

/* Footer */
.footer {
  background: #2d3748;
  color: white;
  text-align: center;
  padding: 2rem;
  margin-top: 4rem;
}

/* Responsive */
@media (max-width: 768px) {
  .nav {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-links {
    gap: 1rem;
  }
  
  .hero h1 {
    font-size: 2rem;
  }
  
  .feature-grid {
    grid-template-columns: 1fr;
  }
}`,
          javascript: `// Page functionality
document.addEventListener('DOMContentLoaded', function() {
  // Smooth scrolling for navigation links
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });
  
  // Button click handlers
  const buttons = document.querySelectorAll('.btn');
  buttons.forEach(button => {
    button.addEventListener('click', function() {
      console.log('Button clicked!');
      // Add your functionality here
    });
  });
});`
        },
        explanation: `This is a complete page layout with header, main content, and footer. It includes responsive design, smooth scrolling navigation, and modern CSS styling.`,
        dependencies: []
      };
      
    default:
      return {
        code: {
          html: `<div class="generated-content">
  <h2>${description}</h2>
  <p>Generated ${type} for ${framework}</p>
</div>`,
          css: `.generated-content {
  padding: 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
}`,
          javascript: `// Generated ${type} functionality
console.log('${type} generated successfully');`
        },
        explanation: `This is a basic ${type} generated for your ${framework} application.`,
        dependencies: []
      };
  }
}

export async function generateBackendAPI(description: string, tags: string[]): Promise<any> {
  try {
    const prompt = `Generate a complete backend API based on this description: "${description}"
    
    Tags: ${tags.join(', ')}
    
    Include:
    1. API endpoints with proper HTTP methods
    2. Request/response schemas
    3. Database models (MongoDB/Mongoose)
    4. Authentication middleware
    5. Error handling
    6. Validation
    7. Rate limiting considerations
    
    Return as JSON with the following structure:
    {
      "endpoints": [...],
      "models": [...],
      "middleware": [...],
      "validation": [...]
    }`;

    const completion = await openai.chat.completions.create({
      model: process.env.AI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert backend developer specializing in Node.js, Express, and MongoDB. Generate production-ready API code with proper security, validation, and error handling.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const response = completion.choices[0]?.message?.content;
    return JSON.parse(response || '{}');
  } catch (error) {
    console.error('Backend API Generation Error:', error);
    throw new Error('Failed to generate backend API');
  }
}

export async function generateDatabaseSchema(description: string, tags: string[]): Promise<any> {
  try {
    const prompt = `Generate a MongoDB database schema based on this description: "${description}"
    
    Tags: ${tags.join(', ')}
    
    Include:
    1. Collection schemas with proper field types
    2. Indexes for performance
    3. Relationships between collections
    4. Validation rules
    5. Default values
    
    Return as JSON with Mongoose schema definitions.`;

    const completion = await openai.chat.completions.create({
      model: process.env.AI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert database architect specializing in MongoDB and Mongoose. Generate optimized schemas with proper indexing and relationships.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 2000,
    });

    const response = completion.choices[0]?.message?.content;
    return JSON.parse(response || '{}');
  } catch (error) {
    console.error('Database Schema Generation Error:', error);
    throw new Error('Failed to generate database schema');
  }
}

export async function chatWithAI(message: string, context?: string): Promise<string> {
  try {
    if (openai && hasOpenAI) {
      const completion = await openai.chat.completions.create({
        model: process.env.AI_MODEL || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant for a no-code website builder platform. Help users with:
            - Design and development guidance
            - Code explanations and troubleshooting
            - Feature suggestions and best practices
            - Technical support and debugging
            
            ${context ? `Context: ${context}` : ''}
            
            Be helpful, concise, and professional.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      return completion.choices[0]?.message?.content || 'Sorry, I could not process your request.';
    } else {
      // Mock responses for development
      return getMockAIResponse(message, context);
    }
  } catch (error) {
    console.error('AI Chat Error:', error);
    return 'Sorry, I encountered an error. Please try again.';
  }
}

function getMockAIResponse(message: string, context?: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('landing page') || lowerMessage.includes('homepage')) {
    return `I can help you create a landing page! Here are some suggestions:

1. **Hero Section**: Add a compelling headline, subtitle, and call-to-action button
2. **Features Section**: Highlight your key features with icons and descriptions
3. **About Section**: Tell your story and build trust
4. **Contact Form**: Capture leads with a simple contact form
5. **Footer**: Add links, social media, and company information

Would you like me to generate a specific component for your landing page?`;
  }
  
  if (lowerMessage.includes('contact form') || lowerMessage.includes('form')) {
    return `I'll help you create a contact form! Here's what I recommend:

**Form Fields:**
- Name (required)
- Email (required)
- Subject (optional)
- Message (required)

**Features to include:**
- Form validation
- Success/error messages
- Responsive design
- Accessibility features

Would you like me to generate the HTML, CSS, and JavaScript for this form?`;
  }
  
  if (lowerMessage.includes('dashboard') || lowerMessage.includes('admin')) {
    return `I can help you create a dashboard layout! Here are the key components:

1. **Sidebar Navigation**: Menu items for different sections
2. **Header**: User info, notifications, search
3. **Main Content Area**: Data tables, charts, or cards
4. **Stats Cards**: Key metrics and KPIs
5. **Data Tables**: Sortable, filterable data display

What type of dashboard are you building? (Analytics, User Management, E-commerce, etc.)`;
  }
  
  if (lowerMessage.includes('button') || lowerMessage.includes('cta')) {
    return `I can help you create effective buttons! Here are some best practices:

**Button Types:**
- Primary: Main actions (blue background)
- Secondary: Secondary actions (outlined)
- Success: Positive actions (green)
- Danger: Destructive actions (red)

**Design Tips:**
- Use clear, action-oriented text
- Make buttons large enough to click easily
- Add hover and focus states
- Ensure good color contrast

What kind of button do you need?`;
  }
  
  if (lowerMessage.includes('responsive') || lowerMessage.includes('mobile')) {
    return `Great question about responsive design! Here are the key principles:

**Mobile-First Approach:**
1. Design for mobile screens first
2. Use flexible grid systems
3. Implement breakpoints for tablets and desktops
4. Test on real devices

**CSS Techniques:**
- Flexbox for layouts
- CSS Grid for complex layouts
- Media queries for breakpoints
- Relative units (rem, em, %)

Would you like me to show you how to make a specific component responsive?`;
  }
  
  if (lowerMessage.includes('color') || lowerMessage.includes('theme')) {
    return `I can help you with color schemes and theming! Here are some suggestions:

**Popular Color Schemes:**
- **Blue & White**: Professional, trustworthy
- **Green & White**: Natural, growth-oriented
- **Purple & Pink**: Creative, modern
- **Orange & Blue**: Energetic, friendly

**Color Guidelines:**
- Use 60-30-10 rule (60% primary, 30% secondary, 10% accent)
- Ensure good contrast ratios
- Consider color psychology
- Test with colorblind users

What mood or industry are you targeting?`;
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('how')) {
    return `I'm here to help you build amazing websites! Here's what I can assist with:

**Design & Layout:**
- Component suggestions
- Layout recommendations
- Color scheme advice
- Typography tips

**Development:**
- Code generation
- Best practices
- Troubleshooting
- Performance optimization

**Features:**
- Forms and validation
- Navigation menus
- Responsive design
- Accessibility

What specific help do you need?`;
  }
  
  // Default response
  return `Thanks for your message! I'm your AI assistant for the website builder. 

I can help you with:
- Creating components and layouts
- Design suggestions and best practices
- Code generation and troubleshooting
- Responsive design and accessibility
- Form creation and validation

What would you like to work on today?`;
}

function buildPrompt(request: CodeGenerationRequest): string {
  const { type, description, framework, tags, existingCode, requirements } = request;
  
  let prompt = `Generate ${type} code for a ${framework} application.\n\n`;
  prompt += `Description: ${description}\n\n`;
  
  if (tags.length > 0) {
    prompt += `Tags: ${tags.join(', ')}\n\n`;
  }
  
  if (requirements) {
    prompt += `Additional Requirements: ${requirements}\n\n`;
  }
  
  if (existingCode) {
    prompt += `Existing Code Context:\n${existingCode}\n\n`;
  }
  
  switch (type) {
    case 'component':
      prompt += `Generate a reusable ${framework} component with:
      - Clean, semantic HTML structure
      - Modern CSS with responsive design
      - TypeScript interfaces for props
      - Accessibility features
      - Hover and focus states
      - Proper error handling`;
      break;
      
    case 'page':
      prompt += `Generate a complete page layout with:
      - Header, main content, and footer
      - Responsive grid/flexbox layout
      - Interactive elements
      - Loading states
      - SEO optimization`;
      break;
      
    case 'api':
      prompt += `Generate API endpoints with:
      - RESTful design principles
      - Proper HTTP status codes
      - Request/response validation
      - Error handling
      - Security considerations`;
      break;
      
    case 'database':
      prompt += `Generate database schema with:
      - Proper data types and constraints
      - Indexes for performance
      - Relationships and references
      - Validation rules`;
      break;
      
    case 'fullstack':
      prompt += `Generate a complete full-stack solution with:
      - Frontend components and pages
      - Backend API endpoints
      - Database models and relationships
      - Authentication and authorization
      - Error handling and validation`;
      break;
  }
  
  prompt += `\n\nReturn the response in this JSON format:
  {
    "code": {
      "html": "...",
      "css": "...",
      "javascript": "...",
      "react": "..." (if applicable)
    },
    "explanation": "...",
    "props": [...] (if applicable),
    "dependencies": [...] (if applicable)
  }`;
  
  return prompt;
}

function parseAIResponse(response: string, type: string): CodeGenerationResponse {
  try {
    
    const parsed = JSON.parse(response);
    return parsed;
  } catch {
    
    const codeRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const matches = [...response.matchAll(codeRegex)];
    
    const code: any = {
      html: '',
      css: '',
      javascript: '',
    };
    
    matches.forEach(match => {
      const language = match[1]?.toLowerCase() || 'javascript';
      const content = match[2];
      
      switch (language) {
        case 'html':
          code.html = content;
          break;
        case 'css':
          code.css = content;
          break;
        case 'javascript':
        case 'js':
          code.javascript = content;
          break;
        case 'jsx':
        case 'tsx':
          code.react = content;
          break;
      }
    });
    
    return {
      code,
      explanation: response.replace(codeRegex, '').trim(),
    };
  }
}
