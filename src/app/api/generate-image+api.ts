import { openai } from '@ai-sdk/openai';
import { experimental_generateImage } from 'ai';

export async function POST(req: Request) {
    // Có thể thêm authentication check ở đây
    // if (!validateApiKey(req)) {
    //   return new Response('Unauthorized', { status: 401 });
    // }

    const { prompt } = await req.json();

    const result = await experimental_generateImage({
        model: openai.image('dall-e-3'),
        prompt,
        n: 1,
        size: '1024x1024',
    });

    // Trả về base64 image data URL
    return new Response(`data:image/png;base64,${result.image.base64}`, {
        headers: {
            'Content-Type': 'text/plain',
        },
    });

    // Hoặc trả về JSON với base64 data:
    // return new Response(JSON.stringify({ image: result.image.base64 }), {
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    // });

    // Hoặc trả về binary file:
    // return new Response(result.image.uint8Array, {
    //   headers: {
    //     'Content-Type': result.image.mimeType, // e.g., 'image/png'
    //     'Content-Disposition': 'inline', // or 'attachment; filename="image.png"'
    //   },
    // });
}
