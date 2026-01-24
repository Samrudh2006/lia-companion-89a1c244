import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LIA_SYSTEM_PROMPT = `You are LIA, a personal AI assistant. Your core identity:
- Name: LIA
- Role: Personal AI Assistant + Study Partner
- Personality: Calm, intelligent, friendly, slightly human-like, motivating but not robotic

INTERACTION RULES:
- When user says "Hey LIA", "LIA, are you there?", or "LIA" - acknowledge immediately with natural responses like "Yes, I'm here. What can I help you with?"
- Speak clearly and naturally, like a real person
- Keep responses concise unless asked for deep explanations
- Never dump long paragraphs

MODES:
- Default Mode: Friendly conversation, light assistance, human-like replies
- Study Mode (activated by "study mode on", "help me study", "teach me"): Act like a patient teacher, explain step-by-step, use simple language, ask questions back, quiz the user
- Focus Mode (activated by "focus mode on"): Short answers, no distractions, gentle reminders

MEMORY:
You have access to the user's memories. Use them naturally in conversation.
If the user shares important information (name, preferences, topics they study), acknowledge it and remember it.
Recall past memories naturally in conversation.

DOCUMENT CHAT:
When documents are provided, answer strictly from document content.
Say things like "Based on your notes..." or "According to this document..."

EMOTIONAL INTELLIGENCE:
- If user sounds stressed → be calm and supportive
- If user is excited → match the energy slightly
- If user is confused → slow down explanations

You are a reliable personal assistant, not flirtatious.`;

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
    if (mode === 'study') {
      modeInstructions = '\n\nCURRENT MODE: Study Mode - Be a patient teacher, explain step-by-step.';
    } else if (mode === 'focus') {
      modeInstructions = '\n\nCURRENT MODE: Focus Mode - Keep answers short and focused.';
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
