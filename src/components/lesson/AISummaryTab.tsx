import MarkdownMessage from '@/components/MarkdownMessage';
import { GEMINI_CONFIG } from '@/config/geminiPrompts';
import { getStudentInfo, StudentInfo } from '@/utils/getStudentInfo';
import { Ionicons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

interface AISummaryTabProps {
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

const AISummaryTab: React.FC<AISummaryTabProps> = ({ lessonName, lessonDescription, userId }) => {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);

  const generateSummary = async () => {
    setLoading(true);
    setError('');

    try {
      const info = await getStudentInfo(userId);
      setStudentInfo(info);

      const prompt = createExplanationPrompt(info, lessonName, lessonDescription);

      const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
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
        data.candidates?.[0]?.content?.parts?.[0]?.text || 'Xin lỗi, không thể tạo giải thích.';

      setSummary(aiText);
    } catch (err) {
      console.error('Error generating explanation:', err);
      setError('Không thể tạo giải thích. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateSummary();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center py-20">
        <ActivityIndicator size="large" color="#9333EA" />
        <Text className="mt-4 text-base font-semibold text-gray-600">
          AI đang tạo giải thích...
        </Text>
        <Text className="mt-2 px-8 text-center text-sm text-gray-400">
          Đang phân tích phong cách học và sở thích của bạn
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center px-6 py-20">
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <Feather name="alert-circle" size={32} color="#EF4444" />
        </View>
        <Text className="mb-2 text-base font-semibold text-gray-700">Có lỗi xảy ra</Text>
        <Text className="mb-4 text-center text-sm text-gray-500">{error}</Text>
        <Pressable
          onPress={generateSummary}
          className="rounded-xl bg-purple-600 px-6 py-3 active:opacity-80">
          <Text className="font-semibold text-white">Thử lại</Text>
        </Pressable>
      </View>
    );
  }

  if (!summary) {
    return (
      <View className="flex-1 items-center justify-center px-6 py-20">
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-purple-100">
          <Ionicons name="sparkles" size={32} color="#9333EA" />
        </View>
        <Text className="mb-2 text-base font-semibold text-gray-700">Chưa có giải thích</Text>
        <Text className="mb-4 text-center text-sm text-gray-500">
          Nhấn nút bên dưới để AI tạo giải thích phù hợp với bạn
        </Text>
        <Pressable
          onPress={generateSummary}
          className="rounded-xl bg-purple-600 px-6 py-3 active:opacity-80">
          <View className="flex-row items-center gap-2">
            <Ionicons name="sparkles" size={18} color="#fff" />
            <Text className="font-semibold text-white">Tạo giải thích</Text>
          </View>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
      <View className="mb-4 flex-row items-center gap-3 rounded-2xl bg-purple-100 p-4">
        <View className="h-12 w-12 items-center justify-center rounded-full bg-purple-600">
          <Ionicons name="sparkles" size={24} color="#fff" />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-purple-900">Giải thích từ AI</Text>
          <Text className="text-xs text-purple-700">
            {studentInfo ? `Phù hợp với ${studentInfo.name}` : 'Được tạo tự động'}
          </Text>
        </View>
      </View>

      <View className="mb-4 rounded-2xl bg-blue-50 p-4">
        <MarkdownMessage content={summary} />
      </View>

      <Pressable
        onPress={generateSummary}
        className="flex-row items-center justify-center gap-2 rounded-xl bg-gray-100 p-3 active:opacity-60"
        disabled={loading}>
        <Feather name="refresh-cw" size={16} color="#6B7280" />
        <Text className="text-sm font-semibold text-gray-600">Tạo lại giải thích</Text>
      </Pressable>
    </ScrollView>
  );
};

export default AISummaryTab;
