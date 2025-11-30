import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function POST(req: Request) {
    const { prompt } = await req.json();

    console.log('🔑 Using Google Gemini for completion');
    console.log('📝 Prompt:', prompt.substring(0, 100));

    const result = await generateText({
        model: google('gemini-2.0-flash'),
        prompt,
        system: 'You are a helpful assistant that can answer questions and help with tasks. Always respond in Vietnamese if the question is in Vietnamese.',
    });

    console.log('✅ Completion generated:', result.text.length, 'characters');

    return new Response(result.text, {
        headers: {
            'Content-Type': 'text/plain',
        },
    });
}
