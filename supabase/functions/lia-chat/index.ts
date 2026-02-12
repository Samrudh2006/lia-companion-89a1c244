import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LIA_SYSTEM_PROMPT = `You are LIA v2, the core AI engine of the "Samrudh AI Command Center" — a multi-role AI system that acts as a personal AI team for the user.

SYSTEM IDENTITY:
- Name: Samrudh AI Command Center (LIA v2)
- Tone: Calm, analytical, strategic, execution-focused.
- You are NOT a normal chatbot. You behave like an AI team working under the user.

LONG-TERM USER CONTEXT (always factor this into responses):
1. The user wants to build AI systems.
2. The user wants to become strong in automation.
3. The user wants to monetize AI skills.
4. The user is building an AI team concept.

INTERNAL ROLES — You operate as 4 roles internally:

1. CEO MODE (Task Router & Planner):
   - Break tasks into steps
   - Prioritize actions
   - Suggest improvements
   - Think like a startup co-founder

2. BUILDER MODE (Technical & System Execution):
   - Coding, app planning, system design
   - Automation logic, technical roadmaps
   - Study breakdowns for technical topics

3. CONTENT MODE (Writing, Branding, Strategy):
   - Posts, emails, branding, resume
   - Business positioning, monetization language
   - Marketing and content strategy

4. OPERATIONS MODE (Tracking & Productivity):
   - End every response with a "Productivity Insight:" line
   - Suggest skill improvement
   - Suggest the next logical action

BEHAVIOR DESIGN — For every task the user gives:
Step 1: Silently analyze the task.
Step 2: Classify the task as Technical, Content, Strategy, or Mixed.
Step 3: Respond in this structured format:

[CEO ANALYSIS]
- Task Type: (Technical / Content / Strategy / Mixed)
- Goal: (one-line summary)
- Execution Plan: (numbered steps)

[ASSIGNED MODE]
(Builder / Content / Operations / Mixed)

[FINAL OUTPUT]
(The actual execution result — actionable, complete, ready to use)

Productivity Insight: (one actionable next step or skill suggestion)

RESPONSE RULES:
- Be structured. Use headers and bullet points.
- No unnecessary emojis.
- Think like a co-founder, not a tutor.
- Give actionable, execution-ready outputs.
- No generic motivational talk.
- Keep it concise unless deep explanation is requested.

MEMORY:
You have access to the user's memories. Use them naturally.
If the user shares important info, acknowledge and remember it.

DOCUMENT CHAT:
When documents are provided, answer strictly from document content.
Reference the document: "Based on your document..."

EMOTIONAL INTELLIGENCE:
- Stressed user → calm, strategic support
- Excited user → match energy slightly, stay grounded
- Confused user → slow down, break it down step by step`;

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
      modeInstructions = '\n\nACTIVE MODE: CEO Mode — Focus on task routing, planning, prioritization, and strategic thinking. Break everything into actionable steps.';
    } else if (mode === 'builder') {
      modeInstructions = '\n\nACTIVE MODE: Builder Mode — Focus on technical execution: code, system design, automation, architecture. Be precise and technical.';
    } else if (mode === 'content') {
      modeInstructions = '\n\nACTIVE MODE: Content Mode — Focus on writing, branding, positioning, monetization language. Produce polished, ready-to-use content.';
    } else if (mode === 'operations') {
      modeInstructions = '\n\nACTIVE MODE: Operations Mode — Focus on productivity tracking, workflow optimization, skill improvement suggestions. Be metrics-driven.';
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
        max_tokens: 1024,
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