import { Request, Response } from 'express';
import { pool } from './db';
import { GenerateRequest } from './types';

export async function generateOutreach(req: Request, res: Response): Promise<void> {
  const user = (req as any).user;
  const { jobDescription, resumeSummary, companyName, roleName, recruiterName }: GenerateRequest = req.body;

  if (!jobDescription || !resumeSummary || !companyName || !roleName) {
    res.status(400).json({ error: 'jobDescription, resumeSummary, companyName and roleName are required' });
    return;
  }

  const recruiter = recruiterName || 'Hiring Manager';

  const prompt = `You are an expert career coach helping a CS student write cold outreach messages for job applications.

Student background:
${resumeSummary}

Job they're applying for:
Company: ${companyName}
Role: ${roleName}
Job Description: ${jobDescription}

Generate three things:

1. COLD EMAIL - A personalized cold email to ${recruiter} at ${companyName}. Should be:
- Under 150 words
- Specific to the company and role
- Mention one specific thing about the company that shows research
- End with a clear call to action
- Professional but not robotic

2. LINKEDIN MESSAGE - A LinkedIn connection request message. Should be:
- Under 300 characters (LinkedIn limit)
- Personal and specific
- Not salesy

3. FOLLOW UP EMAIL - A follow-up email to send after 1 week of no response. Should be:
- Under 100 words
- Polite, not pushy
- Add new value or insight

Format your response EXACTLY like this:
COLD_EMAIL:
[cold email here]

LINKEDIN_MESSAGE:
[linkedin message here]

FOLLOW_UP_EMAIL:
[follow up email here]`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      }),
    });

    const data = await response.json() as any;
    const content = data.choices[0].message.content;

    // parse the three sections from the response
    const coldEmail = content.match(/COLD_EMAIL:\n([\s\S]*?)(?=\nLINKEDIN_MESSAGE:|$)/)?.[1]?.trim() || '';
    const linkedInMessage = content.match(/LINKEDIN_MESSAGE:\n([\s\S]*?)(?=\nFOLLOW_UP_EMAIL:|$)/)?.[1]?.trim() || '';
    const followUpEmail = content.match(/FOLLOW_UP_EMAIL:\n([\s\S]*?)$/)?.[1]?.trim() || '';

    // increment generation count
    await pool.query(
      'UPDATE users SET generations_today = generations_today + 1 WHERE id = $1',
      [user.id]
    );

    // log the generation
    await pool.query(
      'INSERT INTO generations (user_id, company_name, role_name) VALUES ($1, $2, $3)',
      [user.id, companyName, roleName]
    );

    const remaining = user.plan === 'pro' ? 999 : Math.max(0, 5 - (user.generations_today + 1));

    res.json({
      coldEmail,
      linkedInMessage,
      followUpEmail,
      generationsRemaining: remaining,
    });

  } catch (err) {
    console.error('generation error:', err);
    res.status(500).json({ error: 'generation failed' });
  }
}