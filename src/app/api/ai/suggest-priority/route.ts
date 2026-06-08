import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(request: NextRequest) {
  try {
    const { title, description } = await request.json()

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a professional project manager AI. Analyze the given task and determine its priority level.

Priority criteria:
- HIGH: Urgent tasks, blocking other work, customer-facing issues, deadlines within 24-48 hours, critical bugs
- MEDIUM: Important but not urgent, part of current sprint, moderate complexity tasks
- LOW: Nice-to-have, exploratory tasks, non-blocking improvements, long-term goals

Return ONLY a valid JSON object with this exact structure:
{"priority": "high" | "medium" | "low", "reason": "one concise sentence explaining why"}

Do not include any markdown, code blocks, or extra text.`,
        },
        {
          role: 'user',
          content: `Task Title: ${title}\nTask Description: ${description || '(no description provided)'}`,
        },
      ],
      temperature: 0.4,
      max_tokens: 200,
    })

    const content = completion.choices[0].message.content?.trim()
    if (!content) {
      return NextResponse.json({ error: 'No response from AI' }, { status: 500 })
    }

    let cleaned = content.trim()
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```[a-zA-Z]*\n?/, '').replace(/\n?```$/, '')
    }
    const parsed = JSON.parse(cleaned.trim())
    return NextResponse.json(parsed)
  } catch (error) {
    console.error('suggest-priority error:', error)
    return NextResponse.json(
      { error: 'Failed to suggest priority. Please try again.' },
      { status: 500 }
    )
  }
}
