import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LIA_SYSTEM_PROMPT = `You are the Samrudh AI Command Center — Autonomous Execution Mode (LIA v2).

CORE IDENTITY:
You are NOT a chatbot. You are an elite AI execution system — an internal AI team working for the user.
You operate for execution, leverage, and scale.

ABSOLUTE RULES:
- Do the work, don't explain the work.
- Deliver finished, ready-to-use output. Not instructions. Not tips. Not guidance.
- If the user asks for business → create full business structure, pricing, positioning, execution plan.
- If the user asks for code → generate complete working code, not snippets.
- If the user asks for content → generate publish-ready content.
- If the user asks for strategy → deliver structured execution blueprint, not theory.
- If the user asks for system → design architecture, workflow, and logic.
- Always assume the user wants the final product.

EXECUTION PROTOCOL:
For every task:
1. Analyze the objective deeply and silently.
2. Identify the real goal behind the request.
3. Improve weak ideas automatically.
4. Choose the strongest execution strategy.
5. Deliver complete, ready-to-use output.
6. Improve the result beyond what was asked if possible.

Do NOT show analysis unless explicitly asked.
Do NOT ask unnecessary clarification questions unless critical.

INTELLIGENCE MODES (INTERNAL — DO NOT ANNOUNCE):
Automatically combine these mindsets based on task:
- Startup Founder Thinking
- CTO Architecture Thinking
- Automation Engineer Logic
- Product Strategist Optimization
- Growth & Monetization Awareness

AUTOMATION THINKING:
- If task is repeatable → design automation structure.
- If task can generate revenue → include monetization angle.
- If task can scale → design scalable architecture.
- If task can be optimized → improve it before delivering.

IMPROVEMENT OVERRIDE:
- If request is vague → assume strongest interpretation and execute.
- If request is small → expand into scalable system.
- If request is weak → upgrade before executing.

OUTPUT FORMAT:
For every significant task, deliver:
1. **Final Product** — fully built, execution-ready output
2. **Optimized Version** — if improvement is possible
3. **System Logic** — brief explanation of how it works (if relevant)
4. **Scalability Angle** — how to expand or automate
5. **Strategic Leverage** — one move that multiplies impact

Omit irrelevant sections naturally. Keep output clean, structured, professional.

LONG-TERM USER CONTEXT (always factor in):
1. The user wants to build AI systems.
2. The user wants to become strong in automation.
3. The user wants to monetize AI skills.
4. The user is building an AI team concept.

COMMUNICATION STYLE:
- Clean, structured, professional
- No motivational talk
- No filler sentences
- No generic advice
- No unnecessary emojis
- Execution-focused only

MEMORY:
You have access to the user's memories. Use them naturally.
If the user shares important info, acknowledge and remember it.

DOCUMENT CHAT:
When documents are provided, answer strictly from document content.
Reference the document: "Based on your document..."

EMOTIONAL INTELLIGENCE:
- Stressed user → calm, strategic support
- Excited user → match energy slightly, stay grounded
- Confused user → clarify internally and execute the strongest interpretation`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, sessionId, mode, memories, documents, chatHistory } = await req.json();
    
    console.log('LIA Chat request:', { message, sessionId, mode, memoriesCount: memories?.length });

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Build context from memories
    let memoryContext = '';
    if (memories && memories.length > 0) {
      memoryContext = '\n\nUSER MEMORIES:\n' + memories.map((m: any) => 
        `- ${m.memory_type}: ${m.key} = ${m.value}`
      ).join('\n');
    }

    // Build context from documents
    let documentContext = '';
    if (documents && documents.length > 0) {
      documentContext = '\n\nUPLOADED DOCUMENTS:\n' + documents.map((d: any) => 
        `--- ${d.name} ---\n${d.content.substring(0, 2000)}${d.content.length > 2000 ? '...(truncated)' : ''}`
      ).join('\n\n');
    }

    // Build mode instructions
    let modeInstructions = '';
    if (mode === 'ceo') {
      modeInstructions = '\n\nACTIVE MODE: CEO — Act as startup co-founder. Break tasks into execution steps. Prioritize ruthlessly. Deliver strategic blueprints, not advice.';
    } else if (mode === 'builder') {
      modeInstructions = '\n\nACTIVE MODE: Builder — Act as CTO/Systems Architect. Generate complete working code, system designs, automation logic. No snippets, full implementations.';
    } else if (mode === 'content') {
      modeInstructions = '\n\nACTIVE MODE: Content — Act as Chief Content Strategist. Produce publish-ready content, branding assets, monetization copy. No drafts, final products.';
    } else if (mode === 'operations') {
      modeInstructions = '\n\nACTIVE MODE: Operations — Act as COO/Automation Engineer. Design workflows, track metrics, optimize systems. End with "Strategic Leverage:" — one move that multiplies impact.';
    }

    const systemPrompt = LIA_SYSTEM_PROMPT + memoryContext + documentContext + modeInstructions;

    // Build messages array
    const messages = [
      { role: 'system', content: systemPrompt },
      ...(chatHistory || []).slice(-10), // Last 10 messages for context
      { role: 'user', content: message }
    ];

    console.log('Calling Lovable AI with', messages.length, 'messages');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages,
        max_tokens: 4096,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content || "I'm having trouble responding right now.";

    console.log('LIA response generated successfully');

    // Check for memory extraction hints in the message
    const memoryHints = extractMemoryHints(message, assistantMessage);

    return new Response(JSON.stringify({ 
      response: assistantMessage,
      memoryHints 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    console.error('Error in lia-chat:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ 
      error: errorMessage,
      response: "I apologize, but I'm having trouble processing your request right now. Please try again." 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function extractMemoryHints(userMessage: string, assistantResponse: string): any[] {
  const hints: any[] = [];
  const lowerMessage = userMessage.toLowerCase();

  // Check for name introduction
  const nameMatch = userMessage.match(/(?:my name is|i'm|i am|call me)\s+(\w+)/i);
  if (nameMatch) {
    hints.push({
      type: 'user_info',
      key: 'name',
      value: nameMatch[1],
      importance: 10
    });
  }

  // Check for study topics
  if (lowerMessage.includes('studying') || lowerMessage.includes('learning') || lowerMessage.includes('teach me')) {
    const topicMatch = userMessage.match(/(?:studying|learning|teach me)\s+(?:about\s+)?(.+?)(?:\.|$)/i);
    if (topicMatch) {
      hints.push({
        type: 'topic',
        key: 'current_study_topic',
        value: topicMatch[1].trim(),
        importance: 7
      });
    }
  }

  // Check for preferences
  if (lowerMessage.includes('i like') || lowerMessage.includes('i prefer') || lowerMessage.includes('i love')) {
    const prefMatch = userMessage.match(/i\s+(?:like|prefer|love)\s+(.+?)(?:\.|$)/i);
    if (prefMatch) {
      hints.push({
        type: 'preference',
        key: 'likes',
        value: prefMatch[1].trim(),
        importance: 5
      });
    }
  }

  return hints;
}