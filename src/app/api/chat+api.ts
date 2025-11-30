import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export async function POST(req: Request) {
    const { messages } = await req.json();

    console.log('🔑 Using Google Gemini API');
    console.log('📨 Received messages:', messages.length);

    const result = streamText({
        model: google('gemini-2.0-flash-exp'),
        messages,
    });

    return result.toTextStreamResponse({
        headers: {
            'Content-Type': 'application/octet-stream',
            'Content-Encoding': 'none',
        },
    });
}
