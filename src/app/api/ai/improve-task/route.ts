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
          content: `You are a professional task management assistant. When given a task title and description, rewrite them to be:
- Clear and concise
- Action-oriented (start with a strong verb)
- Professional and specific
- Free of ambiguity

Return ONLY a valid JSON object with this exact structure:
{"title": "improved title here", "description": "improved description here"}

Do not include any markdown, code blocks, or extra text.`,
        },
        {
          role: 'user',
          content: `Task Title: ${title}\nTask Description: ${description || '(no description provided)'}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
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
    console.error('improve-task error:', error)
    return NextResponse.json(
      { error: 'Failed to improve task. Please try again.' },
      { status: 500 }
    )
  }
}
