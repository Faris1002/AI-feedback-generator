import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { corsHeaders } from '../_shared/cors.ts'

const GEMINI_API_KEY = "AIzaSyATxuEnQfVJUpcJ7XoIYQey6S6RZaNbcsU"

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { content } = await req.json()

    if (!content) {
      return new Response(
        JSON.stringify({ error: 'Content is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const prompt = `
      Analyze the following customer feedback and provide a comprehensive analysis in JSON format:

      ${content}

      Please provide your analysis in the following JSON structure:
      {
        "summary": "A brief 2-3 sentence summary of the main points",
        "sentiment_score": [number between -1.0 and 1.0, where -1 is very negative, 0 is neutral, 1 is very positive],
        "sentiment_label": "positive" | "negative" | "neutral",
        "issue_tags": ["array", "of", "issue", "categories", "like", "delivery", "product_quality", "customer_service"],
        "improvement_suggestions": ["specific", "actionable", "suggestions", "for", "improvement"],
        "analysis_details": {
          "positive_aspects": ["things", "customers", "liked"],
          "negative_aspects": ["areas", "of", "concern"],
          "recurring_themes": ["common", "patterns", "in", "feedback"]
        }
      }

      Focus on actionable insights that can help improve the business.
    `

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      }
    )

    if (!geminiResponse.ok) {
      throw new Error(`Gemini API error: ${geminiResponse.statusText}`)
    }

    const geminiData = await geminiResponse.json()
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text

    if (!generatedText) {
      throw new Error('No response from Gemini API')
    }

    // Try to parse the JSON response from Gemini
    let analysisData
    try {
      // Extract JSON from the response (Gemini might wrap it in markdown)
      const jsonMatch = generatedText.match(/```json\n([\s\S]*?)\n```/) || generatedText.match(/\{[\s\S]*\}/)
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : generatedText
      analysisData = JSON.parse(jsonStr)
    } catch (parseError) {
      // Fallback if JSON parsing fails
      analysisData = {
        summary: "Analysis completed but format parsing failed",
        sentiment_score: 0,
        sentiment_label: "neutral",
        issue_tags: ["parsing_error"],
        improvement_suggestions: ["Review feedback analysis implementation"],
        analysis_details: {
          positive_aspects: [],
          negative_aspects: [],
          recurring_themes: []
        },
        raw_response: generatedText
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        analysis: analysisData
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error analyzing feedback:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to analyze feedback',
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})