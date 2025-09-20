import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  let prompt: string = '';
  
  try {
    const body = await request.json();
    prompt = body.prompt;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const groqApiKey = (process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || '').trim();
    const temperature = parseFloat(process.env.AI_TEMP || '0.7');
    const maxTokens = parseInt(process.env.AI_MAX_TOKENS || '3000');
    const model = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';

    if (!groqApiKey) {
      console.warn('Groq API key not found. Falling back to smart template generation.');
      const fallbackHTML = generateMockWebsite(prompt);
      const editableElements = extractEditableElements(fallbackHTML);
      return NextResponse.json({
        html: fallbackHTML,
        editableElements,
        success: true,
        message: 'Website generated using smart templates (no Groq API key)'
      });
    }

    const systemPrompt = `You are a professional web developer. Generate a complete, modern, responsive HTML website based on the user's prompt.

Requirements:
- Use modern HTML5, CSS3, and JavaScript
- Make it fully responsive with mobile-first design
- Use Tailwind CSS for styling (include CDN link)
- Include interactive elements and animations
- Make text elements editable by adding data-editable="text" and data-id="unique-id" attributes
- Use semantic HTML structure
- Include proper meta tags and viewport
- Make it visually appealing and professional
- Include at least 3-4 sections (header, hero, features, footer)
- Add hover effects and smooth transitions
- Use modern color schemes and typography
- Include placeholder images using placeholder.com or similar services
- Make buttons and links functional
- Add some JavaScript for interactivity
- Generate a complete HTML document that can be displayed in an iframe

Return ONLY the HTML code, no explanations or markdown formatting.`;

    console.log('Calling Groq API with prompt:', prompt);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: temperature,
        max_tokens: maxTokens,
        stream: false
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Groq API error:', response.status, errorText);
      // Fallback to smart templates if Groq fails
      const fallbackHTML = generateMockWebsite(prompt);
      const editableElements = extractEditableElements(fallbackHTML);
      return NextResponse.json({
        html: fallbackHTML,
        editableElements,
        success: true,
        message: 'Website generated using smart templates (Groq API unavailable)'
      });
    }

    const data = await response.json();
    const generatedHTML = data.choices?.[0]?.message?.content as string | undefined;

    if (!generatedHTML) {
      console.error('No content generated from Groq API');
      // Fallback to smart templates
      const fallbackHTML = generateMockWebsite(prompt);
      const editableElements = extractEditableElements(fallbackHTML);
      return NextResponse.json({
        html: fallbackHTML,
        editableElements,
        success: true,
        message: 'Website generated using smart templates (no content from Groq)'
      });
    }

    console.log('Successfully generated HTML from Groq API');

    // Clean possible markdown fences and ensure a full HTML document
    let cleaned = cleanAndWrapHTML(generatedHTML);

    // Enhance HTML quality and editability
    cleaned = enhanceHTML(cleaned, prompt);

    // Extract editable elements from the cleaned HTML
    const editableElements = extractEditableElements(cleaned);

    return NextResponse.json({
      html: cleaned,
      editableElements,
      success: true,
      message: 'Website generated successfully using Groq AI'
    });

  } catch (error) {
    console.error('Error in generate-website API:', error);
    
    // Fallback to mock website if Groq fails
    const fallbackPrompt = prompt || 'Create a modern website';
    const mockHTML = generateMockWebsite(fallbackPrompt);
    
    return NextResponse.json({ 
      html: mockHTML,
      editableElements: extractEditableElements(mockHTML),
      success: true,
      message: 'Using fallback due to error'
    });
  }
}

function cleanAndWrapHTML(raw: string): string {
  let html = raw || '';
  // Strip markdown code fences like ```html ... ``` or ``` ... ```
  html = html.replace(/^```[a-zA-Z]*\n?/g, '').replace(/```\s*$/g, '').trim();
  // If it looks like a fragment, wrap it into a complete document with Tailwind
  const hasDoc = /<html[\s\S]*?>[\s\S]*<\/html>/i.test(html);
  if (!hasDoc) {
    const hasTailwind = /cdn\.tailwindcss\.com/.test(html);
    const tailwindTag = hasTailwind ? '' : '<script src="https://cdn.tailwindcss.com"></script>';
    html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Website</title>
  ${tailwindTag}
</head>
<body class="bg-white">${html}</body>
</html>`;
  }
  return html;
}

function enhanceHTML(html: string, prompt: string): string {
  let enhanced = html;

  // Add Tailwind if missing
  if (!/cdn\.tailwindcss\.com/.test(enhanced)) {
    enhanced = enhanced.replace(/<head>([\s\S]*?)<\/head>/i, (_m, inner) => {
      return `<head>${inner}\n<script src="https://cdn.tailwindcss.com"></script></head>`;
    });
  }

  // Ensure we have key sections; if not, append a basic hero/features/footer structure
  const hasHero = /hero|<h1|bg-gradient|bg-\[/i.test(enhanced);
  const hasFeatures = /Features|feature|grid md:grid-cols/i.test(enhanced);
  if (!hasHero || !hasFeatures) {
    const scaffold = `
    <section class="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
      <div class="container mx-auto px-4 text-center">
        <h1 class="text-5xl font-bold mb-6" data-editable="text" data-id="hero-title">${escapeHtml(prompt)} Website</h1>
        <p class="text-xl mb-8 max-w-2xl mx-auto" data-editable="text" data-id="hero-subtitle">Crafted by AI with modern, responsive design</p>
        <div class="flex gap-4 justify-center">
          <button class="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors" data-editable="text" data-id="hero-cta-1">Get Started</button>
          <button class="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors" data-editable="text" data-id="hero-cta-2">Learn More</button>
        </div>
      </div>
    </section>
    <section class="py-16 bg-gray-50">
      <div class="container mx-auto px-4">
        <h2 class="text-3xl font-bold text-center mb-10" data-editable="text" data-id="features-title">Features</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div class="bg-white p-6 rounded-xl shadow-sm">
            <h3 class="text-xl font-semibold mb-2" data-editable="text" data-id="feature-1-title">Fast</h3>
            <p class="text-gray-600" data-editable="text" data-id="feature-1-desc">Optimized for performance and SEO.</p>
          </div>
          <div class="bg-white p-6 rounded-xl shadow-sm">
            <h3 class="text-xl font-semibold mb-2" data-editable="text" data-id="feature-2-title">Responsive</h3>
            <p class="text-gray-600" data-editable="text" data-id="feature-2-desc">Looks great on any device.</p>
          </div>
          <div class="bg-white p-6 rounded-xl shadow-sm">
            <h3 class="text-xl font-semibold mb-2" data-editable="text" data-id="feature-3-title">Editable</h3>
            <p class="text-gray-600" data-editable="text" data-id="feature-3-desc">Click text to edit directly.</p>
          </div>
        </div>
      </div>
    </section>`;

    enhanced = enhanced.replace(/<body[^>]*>/i, (m) => `${m}\n${scaffold}\n`);
  }

  // Make common text elements editable with unique ids
  enhanced = addEditableAttributes(enhanced);

  // Inject editing script if missing
  if (!/postMessage\(\{\s*type:\s*'element-updated'/.test(enhanced)) {
    const script = `
    <script>
    document.addEventListener('DOMContentLoaded', function() {
      var editableElements = document.querySelectorAll('[data-editable="text"]');
      editableElements.forEach(function(el){
        el.addEventListener('click', function(){
          this.contentEditable = true; this.focus();
        });
        el.addEventListener('blur', function(){
          this.contentEditable = false;
          window.parent.postMessage({ type: 'element-updated', id: this.dataset.id, content: this.textContent, kind: 'text' }, '*');
        });
      });
    });
    </script>`;
    enhanced = enhanced.replace(/<\/body>/i, script + '\n</body>');
  }

  return enhanced;
}

function addEditableAttributes(html: string): string {
  let counter = 1;
  const tagRegex = /<(h[1-6]|p|a|button|span|li)([^>]*?)>([\s\S]*?)<\/\1>/gi;
  return html.replace(tagRegex, (match, tag, attrs, inner) => {
    if (/data-editable="text"/i.test(attrs)) return match;
    const id = `${tag}-${counter++}`;
    const newAttrs = `${attrs} data-editable="text" data-id="${id}"`;
    return `<${tag}${newAttrs}>${inner}</${tag}>`;
  });
}

function escapeHtml(text: string): string {
  return (text || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'} as any)[c]);
}

function extractEditableElements(html: string) {
  const elements: Array<{id: string, content: string, type: string}> = [];
  
  // Find all elements with data-editable="text" and data-id
  const editableRegex = /data-editable="text"[^>]*data-id="([^"]*)"[^>]*>([^<]*)</gi;
  let match;
  let idCounter = 1;

  while ((match = editableRegex.exec(html)) !== null) {
    const id = match[1] || `editable-${idCounter++}`;
    const content = match[2].trim();
    
    elements.push({
      id,
      content,
      type: 'text'
    });
  }

  return elements;
}

function generateMockWebsite(prompt: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modern Website</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white">
  <!-- Navigation -->
  <nav class="bg-white shadow-sm border-b">
    <div class="container mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <div class="text-2xl font-bold text-blue-600" data-editable="text" data-id="logo">Your Brand</div>
        <div class="hidden md:flex space-x-8">
          <a href="#home" class="text-gray-600 hover:text-blue-600" data-editable="text" data-id="nav-home">Home</a>
          <a href="#about" class="text-gray-600 hover:text-blue-600" data-editable="text" data-id="nav-about">About</a>
          <a href="#contact" class="text-gray-600 hover:text-blue-600" data-editable="text" data-id="nav-contact">Contact</a>
        </div>
        <button class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors" data-editable="text" data-id="nav-cta">Get Started</button>
      </div>
    </div>
  </nav>

  <!-- Hero Section -->
  <section class="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
    <div class="container mx-auto px-4 text-center">
      <h1 class="text-6xl font-bold mb-6" data-editable="text" data-id="hero-title">Welcome to Our Website</h1>
      <p class="text-xl mb-8 max-w-2xl mx-auto" data-editable="text" data-id="hero-subtitle">Creating amazing experiences for our users with modern design and functionality</p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <button class="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors" data-editable="text" data-id="hero-primary">Get Started</button>
        <button class="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors" data-editable="text" data-id="hero-secondary">Learn More</button>
      </div>
    </div>
  </section>

  <!-- Features Section -->
  <section class="py-20 bg-gray-50">
    <div class="container mx-auto px-4">
      <div class="text-center mb-16">
        <h2 class="text-4xl font-bold mb-4" data-editable="text" data-id="features-title">Why Choose Us?</h2>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto" data-editable="text" data-id="features-subtitle">We provide the best solutions for your needs</p>
      </div>
      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div class="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold mb-4" data-editable="text" data-id="feature-1-title">Fast & Reliable</h3>
          <p class="text-gray-600" data-editable="text" data-id="feature-1-desc">Experience lightning-fast performance with our optimized platform</p>
        </div>
        <div class="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div class="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold mb-4" data-editable="text" data-id="feature-2-title">Secure & Trusted</h3>
          <p class="text-gray-600" data-editable="text" data-id="feature-2-desc">Your data is safe with our enterprise-grade security measures</p>
        </div>
        <div class="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div class="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
            <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold mb-4" data-editable="text" data-id="feature-3-title">Easy to Use</h3>
          <p class="text-gray-600" data-editable="text" data-id="feature-3-desc">Intuitive interface designed for users of all skill levels</p>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA Section -->
  <section class="py-20 bg-blue-600 text-white text-center">
    <div class="container mx-auto px-4">
      <h2 class="text-4xl font-bold mb-6" data-editable="text" data-id="cta-title">Ready to Get Started?</h2>
      <p class="text-xl mb-8 max-w-2xl mx-auto" data-editable="text" data-id="cta-subtitle">Join thousands of satisfied customers today</p>
      <button class="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors" data-editable="text" data-id="cta-button">Start Your Journey</button>
    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-gray-900 text-white py-12">
    <div class="container mx-auto px-4 text-center">
      <p class="text-gray-400" data-editable="text" data-id="footer-text">© 2024 Your Company. All rights reserved.</p>
    </div>
  </footer>

  <script>
    document.addEventListener('DOMContentLoaded', function() {
      const editableElements = document.querySelectorAll('[data-editable="text"]');
      editableElements.forEach(element => {
        element.addEventListener('click', function() {
          this.contentEditable = true;
          this.focus();
        });
        
        element.addEventListener('blur', function() {
          this.contentEditable = false;
          window.parent.postMessage({
            type: 'element-updated',
            id: this.dataset.id,
            content: this.textContent,
            type: 'text'
          }, '*');
        });
      });
    });
  </script>
</body>
</html>`;
}