import { AIEvaluationResult } from '@/types/course'

interface EvaluationRequest {
  understanding_text: string
  application_text: string
  video_concepts?: string[]
}

/**
 * Evaluates student understanding using AI
 * Returns mock data if OpenAI key is unavailable
 */
export async function evaluateUnderstanding(
  request: EvaluationRequest
): Promise<AIEvaluationResult> {
  const openaiKey = process.env.OPENAI_API_KEY

  if (!openaiKey) {
    // Return mock evaluation clearly marked
    return generateMockEvaluation(request)
  }

  try {
    return await callOpenAI(request, openaiKey)
  } catch (error) {
    console.error('OpenAI API error, falling back to mock:', error)
    return generateMockEvaluation(request)
  }
}

async function callOpenAI(
  request: EvaluationRequest,
  apiKey: string
): Promise<AIEvaluationResult> {
  // Add timeout to prevent hanging
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 25000) // 25 second timeout

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a strict senior engineer evaluating a student's understanding. 
Your job is to assess their comprehension, not teach them.

Rules:
- Be practical, blunt, and no-nonsense
- Do NOT provide solutions or explanations
- Do NOT explain concepts
- Focus on what's missing or shallow
- Ask probing questions that reveal gaps
- Score harshly but fairly (0-100)

Return ONLY valid JSON with these exact fields:
{
  "understanding_score": <number 0-100>,
  "missing_concepts": [<array of strings>],
  "shallow_learning_detected": <boolean>,
  "follow_up_question": "<string>"
}`
          },
          {
            role: 'user',
            content: `Evaluate this submission:

Understanding: ${request.understanding_text}

Application: ${request.application_text}

${request.video_concepts && request.video_concepts.length > 0 ? `Video covered: ${request.video_concepts.join(', ')}` : ''}

Return JSON only.`
          }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText)
      throw new Error(`OpenAI API error: ${response.status} ${errorText}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      throw new Error('No content in OpenAI response')
    }

    let parsed
    try {
      parsed = JSON.parse(content)
    } catch (parseError) {
      throw new Error('Invalid JSON in OpenAI response')
    }

    // Validate and normalize response
    return {
      understanding_score: Math.max(0, Math.min(100, parseInt(String(parsed.understanding_score)) || 0)),
      missing_concepts: Array.isArray(parsed.missing_concepts) 
        ? parsed.missing_concepts.filter((c: any) => typeof c === 'string').slice(0, 10) // Limit to 10, filter non-strings
        : [],
      shallow_learning_detected: Boolean(parsed.shallow_learning_detected),
      follow_up_question: String(parsed.follow_up_question || '').slice(0, 500) // Limit length
    }
  } catch (error) {
    clearTimeout(timeoutId)
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('OpenAI API request timed out')
    }
    throw error
  }
}

function generateMockEvaluation(request: EvaluationRequest): AIEvaluationResult {
  // Analyze text length and content to generate realistic mock scores
  const understandingLength = request.understanding_text.length
  const applicationLength = request.application_text.length
  const totalLength = understandingLength + applicationLength

  // Base score on length and content quality indicators
  let baseScore = Math.min(100, Math.floor(totalLength / 8))
  
  // Detect shallow responses
  const shallowIndicators = [
    request.understanding_text.toLowerCase().includes('i think'),
    request.understanding_text.toLowerCase().includes('maybe'),
    request.understanding_text.toLowerCase().includes('probably'),
    request.application_text.toLowerCase().includes('i would try'),
    request.application_text.toLowerCase().includes('maybe'),
    totalLength < 200
  ]
  
  const shallowCount = shallowIndicators.filter(Boolean).length
  const shallowDetected = shallowCount >= 2

  // Adjust score based on shallow detection
  if (shallowDetected) {
    baseScore = Math.max(0, baseScore - 30)
  }

  // Generate missing concepts based on video concepts if available
  const missingConcepts: string[] = []
  if (request.video_concepts && request.video_concepts.length > 0) {
    const mentionedConcepts = request.understanding_text.toLowerCase() + ' ' + request.application_text.toLowerCase()
    request.video_concepts.forEach(concept => {
      if (!mentionedConcepts.includes(concept.toLowerCase())) {
        missingConcepts.push(concept)
      }
    })
    // If all concepts mentioned, add some generic ones
    if (missingConcepts.length === 0 && baseScore < 70) {
      missingConcepts.push('Practical implementation details', 'Edge cases')
    }
  } else {
    // Generic missing concepts based on score
    if (baseScore < 60) {
      missingConcepts.push('Core concepts', 'Practical application')
    } else if (baseScore < 80) {
      missingConcepts.push('Advanced nuances')
    }
  }

  // Generate follow-up question
  const followUpQuestions = [
    shallowDetected 
      ? "Your response lacks depth. What specific technical details did you actually learn, not just remember?"
      : "How would you handle edge cases or failure scenarios?",
    baseScore < 50
      ? "You're missing fundamental concepts. What exactly do you not understand?"
      : "What's the first thing that would break if you implemented this?",
    "What assumptions are you making that could be wrong?",
    "How would you debug this if it didn't work as expected?",
    "What's the performance implication of your approach?"
  ]

  const followUpQuestion = followUpQuestions[Math.floor(Math.random() * followUpQuestions.length)]

  return {
    understanding_score: Math.max(0, Math.min(100, baseScore)),
    missing_concepts: missingConcepts.slice(0, 3), // Limit to 3
    shallow_learning_detected: shallowDetected,
    follow_up_question: `[MOCK AI FEEDBACK] ${followUpQuestion}`
  }
}

