/**
 * VÍ DỤ: Cách sử dụng Gemini Prompts
 * File này chứa các ví dụ code để bạn tham khảo
 */

import {
    GEMINI_CONFIG,
    LESSON_CHAT_PROMPT,
    ONBOARDING_PROMPT,
    STUDY_PLAN_PROMPT,
    callGeminiAPI,
    createGeminiRequestBody
} from './geminiPrompts';

// ============================================
// VÍ DỤ 1: Sử dụng ONBOARDING_PROMPT
// ============================================

export async function exampleOnboardingChat(userMessage: string) {
    try {
        // Tạo prompt đầy đủ
        const fullPrompt = `${ONBOARDING_PROMPT.systemPrompt}\n\nUser: ${userMessage}`;

        // Gọi API
        const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
                createGeminiRequestBody(fullPrompt, ONBOARDING_PROMPT.config)
            )
        });

        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        return aiText || 'Xin lỗi, tôi không hiểu.';
    } catch (error) {
        console.error('Error:', error);
        return 'Đã có lỗi xảy ra.';
    }
}

// ============================================
// VÍ DỤ 2: Sử dụng LESSON_CHAT_PROMPT
// ============================================

export async function exampleLessonChat(
    lessonName: string,
    lessonDescription: string,
    userQuestion: string,
    conversationHistory: string = ''
) {
    try {
        // Tạo system prompt với thông tin bài học
        const systemPrompt = LESSON_CHAT_PROMPT.createSystemPrompt(
            lessonName,
            lessonDescription
        );

        // Tạo prompt đầy đủ với lịch sử
        const fullPrompt = `${systemPrompt}\n\nLịch sử hội thoại:\n${conversationHistory}\n\nUser: ${userQuestion}`;

        // Gọi API bằng helper function
        const aiResponse = await callGeminiAPI(fullPrompt, LESSON_CHAT_PROMPT.config);

        return aiResponse;
    } catch (error) {
        console.error('Error:', error);
        return 'Xin lỗi, mình không hiểu câu hỏi của bạn.';
    }
}

// ============================================
// VÍ DỤ 3: Sử dụng STUDY_PLAN_PROMPT
// ============================================

export async function exampleGenerateStudyPlan() {
    try {
        // Dữ liệu mẫu
        const availableTime = {
            'Thứ 2': ['19:00', '21:00'],
            'Thứ 4': ['19:00', '21:00'],
            'Thứ 6': ['19:00', '21:00'],
        };

        const preferredDuration = 60; // phút
        const startDate = '2024-01-15';

        const coursesContext = [
            {
                id: 'course1',
                name: 'React Native Cơ Bản',
                lessons: [
                    { id: 'lesson1', name: 'Giới thiệu React Native', duration: 3600, index: 1 },
                    { id: 'lesson2', name: 'Components và Props', duration: 4200, index: 2 },
                ]
            }
        ];

        // Tạo prompt
        const prompt = STUDY_PLAN_PROMPT.createPrompt(
            availableTime,
            preferredDuration,
            startDate,
            coursesContext
        );

        // Gọi API
        const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
                createGeminiRequestBody(prompt, STUDY_PLAN_PROMPT.config)
            )
        });

        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        // Parse JSON response
        const studyPlan = JSON.parse(aiText);

        return studyPlan;
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

// ============================================
// VÍ DỤ 4: Tạo Prompt Tùy Chỉnh
// ============================================

export async function exampleCustomPrompt(userInput: string) {
    try {
        // Tạo prompt tùy chỉnh
        const customPrompt = `Bạn là một giáo viên tiếng Anh.
        
Nhiệm vụ: Sửa lỗi ngữ pháp trong câu sau và giải thích.

Câu của học sinh: "${userInput}"

Hãy trả lời theo format:
1. Câu đúng: ...
2. Giải thích: ...`;

        // Config tùy chỉnh
        const customConfig = {
            temperature: 0.5,  // Thấp hơn để chính xác hơn
            maxOutputTokens: 500,
        };

        // Gọi API
        const response = await callGeminiAPI(customPrompt, customConfig);

        return response;
    } catch (error) {
        console.error('Error:', error);
        return 'Đã có lỗi xảy ra.';
    }
}

// ============================================
// VÍ DỤ 5: Xử Lý Streaming Response (Advanced)
// ============================================

export async function exampleStreamingChat(userMessage: string) {
    try {
        const prompt = `${LESSON_CHAT_PROMPT.createSystemPrompt('React Native', 'Học React Native')}\n\nUser: ${userMessage}`;

        const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
                createGeminiRequestBody(prompt, LESSON_CHAT_PROMPT.config)
            )
        });

        // Xử lý streaming nếu cần
        if (response.body) {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let result = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                result += decoder.decode(value, { stream: true });
                // Có thể emit event hoặc callback ở đây để update UI real-time
            }

            return result;
        }

        // Fallback to normal response
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    } catch (error) {
        console.error('Error:', error);
        return 'Đã có lỗi xảy ra.';
    }
}

// ============================================
// VÍ DỤ 6: Validate và Parse Response
// ============================================

export async function exampleValidateResponse(userMessage: string) {
    try {
        const response = await callGeminiAPI(
            ONBOARDING_PROMPT.systemPrompt + '\n\nUser: ' + userMessage,
            ONBOARDING_PROMPT.config
        );

        // Thử parse JSON nếu có
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);

                // Validate structure
                if (parsed.userInfo && parsed.isComplete) {
                    console.log('✅ Onboarding complete!');
                    console.log('User info:', parsed.userInfo);
                    return { success: true, data: parsed };
                }
            }
        } catch (parseError) {
            // Không phải JSON, xử lý như text bình thường
        }

        return { success: false, message: response };

    } catch (error) {
        console.error('Error:', error);
        return { success: false, error: 'Đã có lỗi xảy ra.' };
    }
}

// ============================================
// VÍ DỤ 7: Retry Logic với Error Handling
// ============================================

export async function exampleWithRetry(
    prompt: string,
    config: any,
    maxRetries: number = 3
) {
    let lastError: Error | null = null;

    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await callGeminiAPI(prompt, config);
            return response;
        } catch (error) {
            lastError = error as Error;
            console.log(`Attempt ${i + 1} failed, retrying...`);

            // Đợi trước khi retry (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
    }

    throw lastError || new Error('Failed after retries');
}

// ============================================
// VÍ DỤ 8: Cache Response để Tiết Kiệm API Calls
// ============================================

const responseCache = new Map<string, { response: string; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 phút

export async function exampleWithCache(prompt: string, config: any) {
    // Tạo cache key
    const cacheKey = `${prompt}_${JSON.stringify(config)}`;

    // Kiểm tra cache
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log('✅ Using cached response');
        return cached.response;
    }

    // Gọi API nếu không có cache
    const response = await callGeminiAPI(prompt, config);

    // Lưu vào cache
    responseCache.set(cacheKey, {
        response,
        timestamp: Date.now()
    });

    return response;
}

// ============================================
// VÍ DỤ 9: Batch Processing
// ============================================

export async function exampleBatchProcess(questions: string[]) {
    const results = await Promise.all(
        questions.map(async (question) => {
            try {
                const response = await callGeminiAPI(
                    `Trả lời ngắn gọn: ${question}`,
                    { temperature: 0.7, maxOutputTokens: 200 }
                );
                return { question, answer: response, success: true };
            } catch (error) {
                return { question, error: (error as Error).message, success: false };
            }
        })
    );

    return results;
}

// ============================================
// VÍ DỤ 10: Tạo Prompt Động
// ============================================

export function exampleDynamicPrompt(
    role: 'teacher' | 'friend' | 'expert',
    topic: string,
    difficulty: 'easy' | 'medium' | 'hard'
) {
    const rolePrompts = {
        teacher: 'Bạn là một giáo viên kiên nhẫn và dễ hiểu.',
        friend: 'Bạn là một người bạn thân thiện và hài hước.',
        expert: 'Bạn là một chuyên gia với kiến thức sâu rộng.'
    };

    const difficultyInstructions = {
        easy: 'Giải thích đơn giản, dễ hiểu cho người mới bắt đầu.',
        medium: 'Giải thích chi tiết với ví dụ cụ thể.',
        hard: 'Giải thích chuyên sâu với các khái niệm nâng cao.'
    };

    return `${rolePrompts[role]}

Chủ đề: ${topic}
Độ khó: ${difficulty}

${difficultyInstructions[difficulty]}

Hãy trả lời câu hỏi của học sinh một cách phù hợp.`;
}

// ============================================
// EXPORT TẤT CẢ VÍ DỤ
// ============================================

export default {
    exampleOnboardingChat,
    exampleLessonChat,
    exampleGenerateStudyPlan,
    exampleCustomPrompt,
    exampleStreamingChat,
    exampleValidateResponse,
    exampleWithRetry,
    exampleWithCache,
    exampleBatchProcess,
    exampleDynamicPrompt,
};
