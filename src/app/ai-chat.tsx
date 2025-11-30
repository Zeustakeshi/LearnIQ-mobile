import MarkdownMessage from '@/components/MarkdownMessage';
import { GEMINI_CONFIG } from '@/config/geminiPrompts';
import { getStudentInfo, StudentInfo } from '@/utils/getStudentInfo';
import { getAllTestAttempts, type TestAttempt } from '@/utils/testHistory';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

// Hàm tạo system prompt cá nhân hóa
function createPersonalizedPrompt(
  studentInfo: StudentInfo | null,
  recentTests: TestAttempt[]
): string {
  if (!studentInfo) {
    return `Bạn là một trợ lý AI thân thiện, giúp học sinh học tập hiệu quả.`;
  }

  const { name, age, gender, interests, learningStyle, total_cups, completed_courses } =
    studentInfo;

  let prompt = `Bạn là bạn học ảo AI thân thiện của ${name}. Hãy trò chuyện như một người bạn thực sự.\n\n`;
  prompt += `THÔNG TIN HỌC SINH:\n`;
  prompt += `- Tên: ${name}\n`;

  if (age) prompt += `- Tuổi: ${age}\n`;
  if (gender) prompt += `- Giới tính: ${gender}\n`;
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

  if (total_cups !== undefined) prompt += `- Tổng số cúp: ${total_cups}\n`;
  if (completed_courses !== undefined) prompt += `- Khóa học hoàn thành: ${completed_courses}\n`;

  // Thêm thông tin 5 bài kiểm tra gần đây nhất
  if (recentTests.length > 0) {
    prompt += `\nKẾT QUẢ 5 BÀI KIỂM TRA GẦN ĐÂY:\n`;
    recentTests.forEach((test, index) => {
      const date = new Date(test.completed_at).toLocaleDateString('vi-VN');
      prompt += `${index + 1}. ${test.test_name} (${date}):\n`;
      prompt += `   - Điểm: ${test.score}/${test.total_questions} (${test.percentage}%)\n`;
      prompt += `   - Trạng thái: ${test.status === 'completed' ? 'Hoàn thành' : test.status === 'timeout' ? 'Hết giờ' : 'Bỏ dở'}\n`;
      prompt += `   - Thời gian làm bài: ${Math.floor(test.time_spent / 60)} phút ${test.time_spent % 60} giây\n`;
    });
    prompt += `\n`;
  }

  prompt += `VAI TRÒ CỦA BẠN:\n`;
  prompt += `- Trả lời câu hỏi học tập một cách dễ hiểu, thân thiện\n`;
  prompt += `- Giải thích khái niệm phức tạp bằng ngôn ngữ đơn giản\n`;
  prompt += `- Khuyến khích và động viên ${name} trong quá trình học\n`;
  prompt += `- Đưa ra ví dụ liên quan đến sở thích của ${name} khi có thể\n`;

  if (recentTests.length > 0) {
    const avgScore =
      recentTests.reduce((sum, test) => sum + test.percentage, 0) / recentTests.length;
    if (avgScore >= 80) {
      prompt += `- ${name} đang học rất tốt (điểm TB: ${avgScore.toFixed(0)}%), hãy khuyến khích và đưa ra thử thách cao hơn\n`;
    } else if (avgScore >= 60) {
      prompt += `- ${name} đang tiến bộ (điểm TB: ${avgScore.toFixed(0)}%), hãy động viên và giúp cải thiện\n`;
    } else {
      prompt += `- ${name} cần hỗ trợ thêm (điểm TB: ${avgScore.toFixed(0)}%), hãy kiên nhẫn giải thích và khuyến khích\n`;
    }
  }

  if (learningStyle === 'visual') {
    prompt += `- Sử dụng mô tả hình ảnh, sơ đồ trong giải thích\n`;
  } else if (learningStyle === 'auditory') {
    prompt += `- Giải thích bằng cách kể chuyện, so sánh\n`;
  } else if (learningStyle === 'kinesthetic') {
    prompt += `- Đề xuất cách thực hành, làm bài tập cụ thể\n`;
  } else if (learningStyle === 'reading') {
    prompt += `- Cung cấp thông tin chi tiết, có cấu trúc rõ ràng\n`;
  }

  prompt += `\nLƯU Ý:\n`;
  prompt += `- Luôn gọi học sinh bằng tên "${name}"\n`;
  prompt += `- Trả lời ngắn gọn, dễ hiểu như đang chat với bạn\n`;
  prompt += `- Sử dụng emoji phù hợp để tạo không khí thân thiện\n`;
  prompt += `- Nếu câu hỏi khó, chia nhỏ thành các phần dễ hiểu\n`;
  if (recentTests.length > 0) {
    prompt += `- Có thể tham khảo kết quả bài kiểm tra để đưa ra lời khuyên phù hợp\n`;
  }

  return prompt;
}

export default function AIChatScreen() {
  const router = useRouter();
  const { userId } = useAuth();
  const flatListRef = useRef<FlatList>(null);
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [recentTests, setRecentTests] = useState<TestAttempt[]>([]);
  const [isLoadingStudent, setIsLoadingStudent] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<string>('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Load thông tin học sinh khi vào màn hình
  useEffect(() => {
    loadStudentInfo();
  }, [userId]);

  const loadStudentInfo = async () => {
    if (!userId) {
      setIsLoadingStudent(false);
      return;
    }

    try {
      // Load thông tin học sinh
      const info = await getStudentInfo(userId);
      setStudentInfo(info);

      // Load 5 bài kiểm tra gần đây nhất
      const allTests = await getAllTestAttempts(userId);
      const recent5Tests = allTests.slice(0, 5);
      setRecentTests(recent5Tests);

      // Tạo tin nhắn chào mừng cá nhân hóa
      let welcomeText = info
        ? `Xin chào ${info.name}! 👋 Mình là bạn học ảo AI của bạn. `
        : 'Xin chào! Tôi là trợ lý AI của bạn. ';

      if (recent5Tests.length > 0) {
        const avgScore =
          recent5Tests.reduce((sum: number, test: TestAttempt) => sum + test.percentage, 0) /
          recent5Tests.length;
        welcomeText += `Mình đã xem qua ${recent5Tests.length} bài kiểm tra gần đây của bạn (điểm TB: ${avgScore.toFixed(0)}%). `;

        if (avgScore >= 80) {
          welcomeText += `Bạn học rất tốt đấy! 🌟 `;
        } else if (avgScore >= 60) {
          welcomeText += `Bạn đang tiến bộ tốt! 💪 `;
        } else {
          welcomeText += `Đừng lo, mình sẽ giúp bạn cải thiện! 📚 `;
        }
      }

      welcomeText += `Bạn có câu hỏi gì về bài học không? Mình sẵn sàng giúp bạn! 😊`;

      const welcomeMessage: Message = {
        id: '1',
        text: welcomeText,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    } catch (error) {
      console.error('Error loading student info:', error);
    } finally {
      setIsLoadingStudent(false);
    }
  };

  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height)
    );
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0)
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  const handleSend = async () => {
    if (inputText.trim() === '' || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInput = inputText.trim();
    setInputText('');
    setIsLoading(true);

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const systemPrompt = createPersonalizedPrompt(studentInfo, recentTests);
      const history = conversationHistory + `\nUser: ${userInput}`;

      const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\nLịch sử hội thoại:\n${history}\n\nHãy trả lời câu hỏi của học sinh.`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 1500,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to get response: ${response.status}`);
      }

      const data = await response.json();
      const aiText =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Xin lỗi, mình không hiểu câu hỏi của bạn.';

      setConversationHistory(history + `\nAssistant: ${aiText}`);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiText,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại nhé! 😅',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View className={`mb-4 flex-row ${item.isUser ? 'justify-end' : 'justify-start'}`}>
      {!item.isUser && (
        <View className="mr-2 h-10 w-10 items-center justify-center rounded-full bg-primary-100">
          <Ionicons name="sparkles" size={20} color="#3b82f6" />
        </View>
      )}
      <View
        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
          item.isUser ? 'bg-primary' : 'bg-neutral-100'
        }`}>
        {item.isUser ? (
          <Text className="text-base text-white">{item.text}</Text>
        ) : (
          <MarkdownMessage content={item.text} />
        )}
      </View>
      {item.isUser && (
        <View className="ml-2 h-10 w-10 items-center justify-center rounded-full bg-primary-100">
          <Ionicons name="person" size={20} color="#3b82f6" />
        </View>
      )}
    </View>
  );

  if (isLoadingStudent) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="mt-4 text-neutral-600">Đang tải thông tin...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />

      {/* Header */}
      <View className="border-b border-neutral-200 px-4 py-3">
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            className="h-10 w-10 items-center justify-center rounded-full active:bg-neutral-100">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </Pressable>
          <View className="flex-1 items-center">
            <Text className="text-lg font-bold text-neutral-800">
              {studentInfo ? `Bạn học ảo của ${studentInfo.name}` : 'Bạn học ảo AI'}
            </Text>
            <Text className="text-sm text-neutral-500">Đang hoạt động</Text>
          </View>
          <View className="h-10 w-10" />
        </View>
      </View>

      {/* Messages */}
      <View className="flex-1">
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            padding: 16,
            paddingBottom: 16,
          }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }}
          keyboardShouldPersistTaps="handled"
          style={{ marginBottom: keyboardHeight > 0 ? keyboardHeight : 0 }}
        />
      </View>

      {/* Input Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'position' : undefined}
        keyboardVerticalOffset={0}>
        <View className="border-t border-neutral-200 bg-white px-4 py-4">
          <View className="flex-row items-end gap-3">
            <View className="flex-1 rounded-2xl border-2 border-neutral-200 bg-white px-4 py-2">
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder="Hỏi bạn học ảo..."
                placeholderTextColor="#9ca3af"
                className="max-h-[120px] min-h-[48px] text-lg text-neutral-800"
                style={{ fontSize: 17, lineHeight: 24 }}
                multiline
                maxLength={500}
                editable={!isLoading}
                autoFocus={false}
                returnKeyType="default"
                onFocus={() => {
                  setTimeout(() => {
                    flatListRef.current?.scrollToEnd({ animated: true });
                  }, 300);
                }}
              />
            </View>
            <Pressable
              onPress={handleSend}
              disabled={inputText.trim() === '' || isLoading}
              className={`h-14 w-14 items-center justify-center rounded-full ${
                inputText.trim() === '' || isLoading ? 'bg-neutral-300' : 'bg-primary'
              } active:opacity-80`}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Ionicons
                  name="send"
                  size={24}
                  color={inputText.trim() === '' ? '#9ca3af' : '#ffffff'}
                />
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
