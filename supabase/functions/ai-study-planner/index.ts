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
    const { goals, sessionId } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    const goalsText = goals.map((g: any) => 
      `- Subject: ${g.subject}, Goal: ${g.goal}, Deadline: ${g.deadline}, Priority: ${g.priority}`
    ).join('\n');

    console.log('Generating study plan for goals:', goalsText);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          {
            role: 'system',
            content: `You are an expert study coach. Create an optimized daily study schedule based on the user's goals. Consider cognitive science principles like spaced repetition, peak focus times, and break intervals. Return a JSON array of recommendations with timeSlot, subject, duration, and reason.`,
          },
          {
            role: 'user',
            content: `Create a personalized study schedule for today based on these goals:\n${goalsText}\n\nReturn only valid JSON in this format: {"recommendations": [{"timeSlot": "9:00 AM - 10:30 AM", "subject": "Subject Name", "duration": "90 min", "reason": "Why this time slot"}]}`,
          },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', errorText);
      throw new Error('Failed to generate study plan');
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // Parse JSON from response
    let recommendations = [];
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        recommendations = parsed.recommendations || [];
      }
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      // Fallback recommendations
      recommendations = [
        { timeSlot: "9:00 AM - 10:30 AM", subject: goals[0]?.subject || "Study", duration: "90 min", reason: "Peak morning focus" },
        { timeSlot: "11:00 AM - 12:00 PM", subject: "Review", duration: "60 min", reason: "Consolidate learning" },
        { timeSlot: "2:00 PM - 3:30 PM", subject: goals[1]?.subject || "Practice", duration: "90 min", reason: "Afternoon active learning" },
      ];
    }

    return new Response(JSON.stringify({ recommendations }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    console.error('Error in ai-study-planner:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
