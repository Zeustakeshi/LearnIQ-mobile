import MarkdownMessage from '@/components/MarkdownMessage';
import { GEMINI_CONFIG } from '@/config/geminiPrompts';
import { getStudentInfo, StudentInfo } from '@/utils/getStudentInfo';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';

interface ExplainLessonModalProps {
  visible: boolean;
  onClose: () => void;
  lessonName: string;
  lessonDescription: string;
  userId: string;
}

function createExplanationPrompt(
  studentInfo: StudentInfo | null,
  lessonName: string,
  lessonDescription: string
): string {
  if (!studentInfo) {
    return `Hãy giải thích bài học "${lessonName}" một cách dễ hiểu:\n\n${lessonDescription}`;
  }

  const { name, age, interests, learningStyle } = studentInfo;

  let prompt = `Bạn là gia sư AI của ${name}. Hãy giải thích bài học sau theo cách phù hợp nhất với ${name}.\n\n`;
  prompt += `THÔNG TIN HỌC SINH:\n`;
  prompt += `- Tên: ${name}\n`;
  if (age) prompt += `- Tuổi: ${age}\n`;
  if (interests && interests.length > 0) {
    prompt += `- Sở thích: ${interests.join(', ')}\n`;
  }

  if (learningStyle) {
    const styleMap = {
      visual: 'học qua hình ảnh và sơ đồ',
      auditory: 'học qua nghe và thảo luận',
      kinesthetic: 'học qua thực hành',
      reading: 'học qua đọc và viết',
    };
    prompt += `- Phong cách học: ${styleMap[learningStyle]}\n`;
  }

  prompt += `\nBÀI HỌC CẦN GIẢI THÍCH:\n`;
  prompt += `Tên bài: ${lessonName}\n`;
  prompt += `Mô tả: ${lessonDescription}\n\n`;

  prompt += `YÊU CẦU GIẢI THÍCH:\n`;
  prompt += `1. Tóm tắt nội dung chính của bài học bằng ngôn ngữ đơn giản, dễ hiểu\n`;
  prompt += `2. Chia nhỏ kiến thức thành các phần logic, dễ tiếp thu\n`;
  prompt += `3. Đưa ra ít nhất 3-5 ví dụ cụ thể liên quan đến:\n`;

  if (interests && interests.length > 0) {
    prompt += `   - Sở thích của ${name}: ${interests.join(', ')}\n`;
  }
  prompt += `   - Cuộc sống hàng ngày của học sinh\n`;
  prompt += `   - Các tình huống thực tế dễ hình dung\n`;

  if (learningStyle === 'visual') {
    prompt += `4. Mô tả hình ảnh, sơ đồ, biểu đồ để ${name} dễ hình dung\n`;
    prompt += `5. Sử dụng emoji và ký hiệu để minh họa\n`;
  } else if (learningStyle === 'auditory') {
    prompt += `4. Kể chuyện, so sánh với các tình huống quen thuộc\n`;
    prompt += `5. Đề xuất cách ${name} có thể giải thích lại cho người khác\n`;
  } else if (learningStyle === 'kinesthetic') {
    prompt += `4. Đề xuất hoạt động thực hành, bài tập cụ thể\n`;
    prompt += `5. Gợi ý cách ${name} có thể áp dụng kiến thức vào thực tế\n`;
  } else if (learningStyle === 'reading') {
    prompt += `4. Cung cấp thông tin chi tiết, có cấu trúc rõ ràng\n`;
    prompt += `5. Liệt kê các điểm chính cần ghi nhớ\n`;
  }

  prompt += `6. Kết thúc bằng 2-3 câu hỏi để ${name} tự kiểm tra hiểu bài\n\n`;

  prompt += `LƯU Ý:\n`;
  prompt += `- Gọi học sinh bằng tên "${name}"\n`;
  prompt += `- Sử dụng giọng điệu thân thiện, động viên\n`;
  prompt += `- Giải thích như đang trò chuyện trực tiếp với ${name}\n`;
  prompt += `- Đưa ra càng nhiều ví dụ thực tế càng tốt\n`;
  prompt += `- Sử dụng emoji phù hợp để tạo không khí vui vẻ\n`;

  return prompt;
}

const ExplainLessonModal: React.FC<ExplainLessonModalProps> = ({
  visible,
  onClose,
  lessonName,
  lessonDescription,
  userId,
}) => {
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible && !explanation) {
      loadExplanation();
    }
  }, [visible]);

  const loadExplanation = async () => {
    setLoading(true);
    setError('');

    try {
      // Load student info
      const info = await getStudentInfo(userId);
      setStudentInfo(info);

      // Generate explanation
      const prompt = createExplanationPrompt(info, lessonName, lessonDescription);

      const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 2000,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      const aiText =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Xin lỗi, không thể tạo giải thích cho bài học này.';

      setExplanation(aiText);
    } catch (err) {
      console.error('Error generating explanation:', err);
      setError('Đã có lỗi xảy ra khi tạo giải thích. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setExplanation('');
    setError('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={handleClose}>
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="border-b border-neutral-200 px-4 py-4 pt-12">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-xl font-bold text-neutral-800">Giải thích dễ hiểu</Text>
              <Text className="mt-1 text-sm text-neutral-500">{lessonName}</Text>
            </View>
            <Pressable
              onPress={handleClose}
              className="h-10 w-10 items-center justify-center rounded-full active:bg-neutral-100">
              <Ionicons name="close" size={24} color="#374151" />
            </Pressable>
          </View>
        </View>

        {/* Content */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}>
          {loading && (
            <View className="flex-1 items-center justify-center py-20">
              <ActivityIndicator size="large" color="#3b82f6" />
              <Text className="mt-4 text-center text-neutral-600">
                Đang tạo giải thích phù hợp với bạn...
              </Text>
              <Text className="mt-2 px-8 text-center text-sm text-neutral-400">
                AI đang phân tích phong cách học và sở thích của bạn
              </Text>
            </View>
          )}

          {error && !loading && (
            <View className="rounded-xl bg-red-50 p-4">
              <View className="mb-2 flex-row items-center gap-2">
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text className="font-semibold text-red-800">Lỗi</Text>
              </View>
              <Text className="text-red-700">{error}</Text>
              <Pressable
                onPress={loadExplanation}
                className="mt-3 rounded-lg bg-red-600 px-4 py-2 active:opacity-80">
                <Text className="text-center font-semibold text-white">Thử lại</Text>
              </Pressable>
            </View>
          )}

          {explanation && !loading && (
            <View className="rounded-xl bg-blue-50 p-4">
              <View className="mb-3 flex-row items-center gap-2">
                <Ionicons name="sparkles" size={20} color="#3b82f6" />
                <Text className="font-semibold text-blue-900">Giải thích từ AI</Text>
              </View>
              <MarkdownMessage content={explanation} />
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

export default ExplainLessonModal;
