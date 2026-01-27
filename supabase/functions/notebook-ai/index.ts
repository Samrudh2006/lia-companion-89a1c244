import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, content, question, sessionId, topic, numQuestions, notes } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    console.log('NotebookLM action:', action);

    let systemPrompt = '';
    let userPrompt = '';

    switch (action) {
      case 'summarize':
        systemPrompt = `You are an expert at analyzing and summarizing study notes. Provide a concise summary and extract key points for studying.`;
        userPrompt = `Summarize this note and extract 3-5 key points:\n\n${content || notes}\n\nReturn JSON: {"summary": "brief summary", "keyPoints": ["point1", "point2", "point3"]}`;
        break;

      case 'qa':
        systemPrompt = `You are a helpful study assistant. Answer questions based on the provided notes. Be concise but thorough.`;
        userPrompt = `Based on these notes:\n\n${content || notes}\n\nAnswer this question: ${question}`;
        break;

      case 'generate_quiz':
        systemPrompt = `You are an expert quiz creator. Generate multiple choice questions with exactly 4 options each.
Return ONLY valid JSON with this exact structure, no other text:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": 0,
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}
Make questions challenging but fair. Vary difficulty levels.`;
        userPrompt = `Generate ${numQuestions || 5} multiple choice quiz questions about: ${topic}`;
        break;

      case 'flashcards':
        systemPrompt = `You are an expert at creating effective flashcards for studying.
Generate flashcards in JSON format with "front" (question/term) and "back" (answer/definition).
Focus on key concepts and ensure answers are concise but complete.
Return ONLY a valid JSON array, no other text.`;
        userPrompt = `Create ${numQuestions || 5} flashcards from these notes:\n\n${content || notes}\n\nReturn as JSON array: [{"front": "...", "back": "..."}]`;
        break;

      case 'explain':
        systemPrompt = `You are a patient and knowledgeable tutor who explains concepts clearly.
Use analogies and examples when helpful.
Break down complex ideas into simpler parts.
Adapt your explanation style to be engaging and educational.`;
        userPrompt = `Please explain this concept in detail: ${topic}`;
        break;

      default:
        throw new Error('Invalid action: ' + action);
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', errorText);
      throw new Error('Failed to process request');
    }

    const data = await response.json();
    const aiContent = data.choices?.[0]?.message?.content || '';

    // Handle different response types
    if (action === 'summarize') {
      try {
        const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return new Response(JSON.stringify(parsed), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      } catch (e) {
        console.error('Failed to parse summary:', e);
      }
      return new Response(JSON.stringify({
        summary: aiContent.slice(0, 200),
        keyPoints: ["Review this material", "Practice active recall", "Create flashcards"],
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'generate_quiz' || action === 'flashcards') {
      try {
        const jsonMatch = aiContent.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return new Response(JSON.stringify(parsed), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      } catch (e) {
        console.error('Failed to parse JSON:', e);
      }
      // Return default structure on parse error
      if (action === 'generate_quiz') {
        return new Response(JSON.stringify({
          questions: [{
            question: `What is ${topic}?`,
            options: ["Option A", "Option B", "Option C", "Option D"],
            correct_answer: 0,
            explanation: "Please try again for better questions."
          }]
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify([
        { front: "Error generating flashcards", back: "Please try again" }
      ]), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Default: return as answer/content
    return new Response(JSON.stringify({ answer: aiContent, content: aiContent }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    console.error('Error in notebook-ai:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
