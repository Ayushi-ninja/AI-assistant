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
          content: `You are a professional project manager and productivity expert. Break down the given task into 3-5 clear, specific, actionable subtasks.

Each subtask should:
- Start with an action verb (Research, Create, Review, Test, Deploy, etc.)
- Be concrete and completable in 1-4 hours
- Be logically sequenced when possible
- Avoid vague language

Return ONLY a valid JSON object with this exact structure:
{"subtasks": ["subtask 1", "subtask 2", "subtask 3"]}

The array must contain 3 to 5 strings. Do not include any markdown, code blocks, or extra text.`,
        },
        {
          role: 'user',
          content: `Task Title: ${title}\nTask Description: ${description || '(no description provided)'}`,
        },
      ],
      temperature: 0.6,
      max_tokens: 400,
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
    console.error('generate-subtasks error:', error)
    return NextResponse.json(
      { error: 'Failed to generate subtasks. Please try again.' },
      { status: 500 }
    )
  }
}
