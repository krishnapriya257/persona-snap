import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { type, userData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let systemPrompt = "";
    let userPrompt = "";

    const userInfo = `Name: ${userData.name}, Age: ${userData.age}, Gender: ${userData.gender}, Hobbies: ${userData.hobbies}, Music taste: ${userData.musicTaste}, About: ${userData.about}`;

    switch (type) {
      case "weekly":
        systemPrompt = "You are a mystical AI personality oracle. Generate a weekly insight for the user based on their personality profile. Include relationship advice, career guidance, and personal growth tips. Be specific, warm, and insightful. Keep it under 200 words. Return JSON with fields: weeklyPrediction, relationshipAdvice, careerAdvice, growthTip.";
        userPrompt = `Generate a weekly AI insight for this user: ${userInfo}. Current week: ${new Date().toISOString().slice(0, 10)}`;
        break;
      case "personality":
        systemPrompt = "You are an AI personality analyst. Based on user data, generate personality traits and a deep analysis. Return JSON with fields: positiveTraits (array of 3-4 strings), darkTraits (array of 3 strings), emotionalAnalysis (string, 2-3 sentences), growthPotential (string, 2-3 sentences), prediction (string, 1 sentence positive prediction).";
        userPrompt = `Analyze this user's personality: ${userInfo}`;
        break;
      case "daily_quote":
        systemPrompt = "You are a motivational AI. Generate a personalized motivational quote based on the user's interests. Return JSON with field: quote (string).";
        userPrompt = `Generate a motivational quote for: ${userInfo}`;
        break;
      default:
        throw new Error("Invalid type");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_insight",
              description: "Return the generated insight as structured data",
              parameters: type === "weekly" ? {
                type: "object",
                properties: {
                  weeklyPrediction: { type: "string" },
                  relationshipAdvice: { type: "string" },
                  careerAdvice: { type: "string" },
                  growthTip: { type: "string" },
                },
                required: ["weeklyPrediction", "relationshipAdvice", "careerAdvice", "growthTip"],
                additionalProperties: false,
              } : type === "personality" ? {
                type: "object",
                properties: {
                  positiveTraits: { type: "array", items: { type: "string" } },
                  darkTraits: { type: "array", items: { type: "string" } },
                  emotionalAnalysis: { type: "string" },
                  growthPotential: { type: "string" },
                  prediction: { type: "string" },
                },
                required: ["positiveTraits", "darkTraits", "emotionalAnalysis", "growthPotential", "prediction"],
                additionalProperties: false,
              } : {
                type: "object",
                properties: { quote: { type: "string" } },
                required: ["quote"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_insight" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    let result;
    if (toolCall) {
      result = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback: try parsing content
      const content = data.choices?.[0]?.message?.content || "{}";
      result = JSON.parse(content);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("personality-ai error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
