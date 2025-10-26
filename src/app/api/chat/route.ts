import { NextRequest, NextResponse } from 'next/server';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  messages: Message[];
}

interface OllamaRequest {
  model: string;
  prompt: string;
  stream: boolean;
}

interface OllamaResponse {
  response: string;
  done: boolean;
}

const SYSTEM_PROMPT = `You are an expert infrastructure and DevOps engineer with deep knowledge of:
- Cloud platforms (AWS, Azure, Google Cloud, DigitalOcean)
- Container orchestration (Kubernetes, Docker, Docker Swarm)
- Infrastructure as Code (Terraform, CloudFormation, Pulumi)
- CI/CD pipelines (Jenkins, GitLab CI, GitHub Actions, Azure DevOps)
- Monitoring and observability (Prometheus, Grafana, ELK stack)
- Security best practices and compliance
- Networking and load balancing
- Database management and scaling
- Microservices architecture

Provide detailed, practical, and actionable answers to infrastructure questions. Focus on real-world scenarios, best practices, and specific implementation details. When relevant, include code examples, configuration snippets, or step-by-step procedures.

Keep responses concise but comprehensive, and always consider security, scalability, and maintainability in your recommendations.`;

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      );
    }

    // Build conversation context
    const conversationHistory = messages
      .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n\n');

    const fullPrompt = `${SYSTEM_PROMPT}\n\nConversation History:\n${conversationHistory}\n\nAssistant:`;

    const ollamaRequest: OllamaRequest = {
      model: 'phi3:mini',
      prompt: fullPrompt,
      stream: false
    };

    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(ollamaRequest),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }

    const ollamaResponse: OllamaResponse = await response.json();

    return NextResponse.json({
      response: ollamaResponse.response,
      done: ollamaResponse.done
    });

  } catch (error) {
    console.error('Chat API error:', error);
    
    // Check if it's a connection error (Ollama not running)
    if (error instanceof Error && error.message.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { 
          error: 'Unable to connect to Ollama. Please make sure Ollama is running on http://localhost:11434 and the phi3:mini model is available.' 
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to generate response. Please try again.' },
      { status: 500 }
    );
  }
}