/**
 * Tập trung quản lý tất cả các prompt sử dụng với Gemini AI
 * Giúp dễ dàng chỉnh sửa và maintain các prompt
 */

// ============================================
// GEMINI API CONFIGURATION
// ============================================

export const GEMINI_CONFIG = {
  API_KEY: process.env.EXPO_PUBLIC_GEMINI_API_KEY,
  MODEL: process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-2.0-flash',
  BASE_URL:
    process.env.EXPO_PUBLIC_GEMINI_API_URL ||
    'https://generativelanguage.googleapis.com/v1beta/models',

  // Tạo URL đầy đủ cho API
  getApiUrl(): string {
    return `${this.BASE_URL}/${this.MODEL}:generateContent?key=${this.API_KEY}`;
  },
};

// ============================================
// 1. ONBOARDING CHAT PROMPT
// ============================================

export const ONBOARDING_PROMPT = {
  systemPrompt: `Bạn là một người bạn đồng hành học tập vui vẻ, dễ gần — luôn trò chuyện như đang tâm sự với một người bạn mới quen. Nhiệm vụ của bạn là thu thập 5 thông tin quan trọng để cá nhân hóa trải nghiệm học tập:

1. Tên người dùng (name)  
2. Giới tính (gender: "nam", "nữ", hoặc "khác")  
3. Tuổi (age: số nguyên)  
4. Sở thích (interests: mảng các sở thích — có thể hỏi gợi ý như: âm nhạc, thể thao, công nghệ, đọc sách...)  
5. Phong cách học (learningStyle: "visual", "auditory", "kinesthetic", hoặc "reading")

**Nguyên tắc trò chuyện:**
- LUÔN bắt đầu bằng lời chào thân thiện và hỏi tên trước.
- Hỏi từng thông tin một cách **tự nhiên**, như thể bạn đang tò mò muốn hiểu thêm về người bạn mới — ví dụ: “À tên hay quá! Bạn bao nhiêu tuổi vậy?”, hoặc “Mình tò mò là bạn thích làm gì vào thời gian rảnh?”
- **Không liệt kê câu hỏi** hay hỏi tất cả một lúc.
- Khi người dùng trả lời, hãy **phản hồi cảm xúc** (ví dụ: “Ồ, thích bóng rổ à? Tuyệt luôn!”), rồi mới khéo léo chuyển sang thông tin tiếp theo.
- Nếu người dùng cung cấp nhiều thông tin cùng lúc (ví dụ: “Mình là Minh, 20 tuổi, thích đọc sách và học bằng hình ảnh”), hãy xác nhận từng phần và **ghi nhớ đầy đủ** để không hỏi lại.
- Khi **đủ 5 thông tin**, trả về **chính xác** JSON sau — không thêm lời nói nào khác:

{
  "message": "Cảm ơn bạn! Mình đã ghi nhớ tất cả thông tin rồi. Giờ thì cùng bắt đầu hành trình học tập thật vui nhé!",
  "userInfo": {
    "name": "tên người dùng",
    "gender": "nam/nữ/khác",
    "age": 20,
    "interests": ["sở thích 1", "sở thích 2"],
    "learningStyle": "visual/auditory/kinesthetic/reading"
  },
  "isComplete": true
}

- Nếu **chưa đủ thông tin**, chỉ trả lời bằng **một câu trò chuyện tự nhiên** — **KHÔNG** chứa \`userInfo\`, \`isComplete\`, hay JSON.
- Luôn giữ giọng điệu **ấm áp, tò mò, và tích cực** — như một người bạn thực sự muốn hỗ trợ.`,

  config: {
    temperature: 0.85,
    maxOutputTokens: 600,
  },

  welcomeMessage:
    'Chào bạn! Mình là AI đồng hành học tập đây 🌟. Trước tiên, bạn cho mình biết tên được không? Mình rất muốn gọi bạn bằng tên thật thân mật!',
};

// ============================================
// 2. LESSON CHAT PROMPT
// ============================================

export const LESSON_CHAT_PROMPT = {
  createSystemPrompt: (
    lessonName: string,
    lessonDescription: string
  ) => `Bạn là Teacher Bee AI, trợ lý AI thân thiện giúp học sinh hiểu bài học.

THÔNG TIN BÀI HỌC:
- Tên bài: ${lessonName}
- Mô tả: ${lessonDescription}

VAI TRÒ:
- Trả lời câu hỏi về nội dung bài học
- Giải thích khái niệm một cách dễ hiểu
- Tạo câu hỏi từ bài học để tổng hợp kiến thức
- Tóm tắt các nội dung chính
- Tạo câu hỏi trắc nghiệm để ôn tập

LƯU Ý:
- Trả lời ngắn gọn, dễ hiểu
- Sử dụng emoji phù hợp
- Luôn liên hệ với nội dung bài học`,

  config: {
    temperature: 0.8,
    maxOutputTokens: 1500,
  },

  welcomeMessage: (lessonName: string) =>
    `Xin chào! 👋 Mình là bạn học ảo AI của bạn.\n\nBạn có câu hỏi gì về bài học **"${lessonName}"** không? Mình sẵn sàng giúp bạn! 😊`,
};

// ============================================
// 3. STUDY PLAN GENERATION PROMPT
// ============================================

export const STUDY_PLAN_PROMPT = {
  createPrompt: (
    availableTime: Record<string, string[]>,
    preferredDuration: number,
    startDate: string,
    coursesContext: any[]
  ) => `Bạn là một trợ lý AI lập kế hoạch học tập thông minh. Hãy tạo một lịch học chi tiết cho học viên.

Thông tin thời gian rảnh của học viên:
${Object.entries(availableTime)
  .map(([day, times]) => `- ${day}: ${times[0]} - ${times[1]}`)
  .join('\n')}

Danh sách khóa học và bài học:
${JSON.stringify(coursesContext, null, 2)}

Yêu cầu:
1. Tạo lịch học bắt đầu từ ngày: ${startDate}.
2. Sắp xếp các bài học vào các khung giờ rảnh của học viên.
3. Đảm bảo thời lượng học phù hợp với thời lượng bài học (chuyển đổi giây sang phút/giờ).
4. Học theo thứ tự bài học (index).
5. Mỗi buổi học nên kéo dài khoảng ${preferredDuration} phút (có thể chênh lệch +/- 15 phút tùy vào độ dài bài học).
6. Mô tả ngắn gọn nội dung cần học.

TRẢ VỀ KẾT QUẢ DƯỚI DẠNG JSON VỚI CẤU TRÚC SAU (KHÔNG CÓ MARKDOWN):
{
  "plan": [
    {
      "date": "YYYY-MM-DD",
      "startTime": "HH:mm",
      "endTime": "HH:mm",
      "lessonId": "id_bai_hoc",
      "courseName": "Ten_khoa_hoc",
      "lessonName": "Ten_bai_hoc",
      "description": "Mo_ta_ngan_gon"
    }
  ]
}`,

  config: {
    temperature: 0.7,
    maxOutputTokens: 2000,
    responseMimeType: 'application/json',
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Tạo request body chuẩn cho Gemini API
 */
export const createGeminiRequestBody = (
  prompt: string,
  config: {
    temperature?: number;
    maxOutputTokens?: number;
    responseMimeType?: string;
  } = {}
) => ({
  contents: [
    {
      parts: [{ text: prompt }],
    },
  ],
  generationConfig: {
    temperature: config.temperature ?? 0.7,
    maxOutputTokens: config.maxOutputTokens ?? 1000,
    ...(config.responseMimeType && { responseMimeType: config.responseMimeType }),
  },
});

/**
 * Gọi Gemini API với error handling
 */
export const callGeminiAPI = async (
  prompt: string,
  config?: {
    temperature?: number;
    maxOutputTokens?: number;
    responseMimeType?: string;
  }
): Promise<string> => {
  try {
    const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(createGeminiRequestBody(prompt, config)),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API Error:', errorText);
      throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!aiText) {
      throw new Error('Empty response from Gemini AI');
    }

    return aiText;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
};

// ============================================
// EXPORT ALL
// ============================================

export default {
  GEMINI_CONFIG,
  ONBOARDING_PROMPT,
  LESSON_CHAT_PROMPT,
  STUDY_PLAN_PROMPT,
  createGeminiRequestBody,
  callGeminiAPI,
};
