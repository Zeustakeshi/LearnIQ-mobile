import { GEMINI_CONFIG } from '@/config/geminiPrompts';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

// Gọi Google Gemini API trực tiếp (không qua Expo API route)
export default function ChatDirectScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
    };

    console.log('📤 Sending message (DIRECT):', userMessage.content);

    // Add user message immediately
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setError(null);
    setIsLoading(true);

    // Scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      // Prepare conversation history for Gemini
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      // Add current user message
      contents.push({
        role: 'user',
        parts: [{ text: userMessage.content }],
      });

      console.log('🌐 Calling Gemini API directly...');

      const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.9,
            topK: 1,
            topP: 1,
            maxOutputTokens: 2048,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Gemini API Error:', errorData);
        throw new Error(
          `API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`
        );
      }

      const data = await response.json();
      console.log('✅ Gemini response received');

      // Extract text from response
      const assistantText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';

      // Add assistant message
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantText,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Scroll to bottom
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (err: any) {
      console.error('❌ Chat error:', err);
      setError(err.message || 'Đã xảy ra lỗi khi gửi tin nhắn');
    } finally {
      setIsLoading(false);
    }
  };

  // Debug info
  console.log('📊 Messages count:', messages.length);
  console.log('⏳ Is loading:', isLoading);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-4">
        {/* Header */}
        <View className="border-b border-gray-200 py-4">
          <Text className="text-2xl font-bold text-gray-800">AI Chat (Direct)</Text>
          <Text className="text-sm text-gray-500">Google Gemini 2.0 - Direct API</Text>
          <Text className="mt-1 text-xs text-green-600">✅ Không cần API route</Text>
        </View>

        {/* Error Display */}
        {error && (
          <View className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <Text className="mb-1 font-semibold text-red-600">⚠️ Lỗi:</Text>
            <Text className="text-sm text-red-600">{error}</Text>
          </View>
        )}

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 py-4"
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}>
          {messages.length === 0 && !isLoading && (
            <View className="flex-1 items-center justify-center py-12">
              <Text className="text-center text-base text-gray-400">
                👋 Bắt đầu cuộc trò chuyện{'\n'}bằng cách gửi tin nhắn bên dưới
              </Text>
              <Text className="mt-4 text-xs text-green-600">
                ✅ Version này gọi API trực tiếp{'\n'}Hoạt động trên mọi platform
              </Text>
            </View>
          )}

          {messages.map((m, index) => (
            <View key={m.id || index} className="mb-4">
              <View
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  m.role === 'user'
                    ? 'ml-auto self-end bg-blue-500'
                    : 'self-start border border-gray-200 bg-white'
                }`}>
                <Text
                  className={`mb-1 text-xs font-semibold ${
                    m.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                  {m.role === 'user' ? '👤 Bạn' : '🤖 AI'}
                </Text>

                <Text className={m.role === 'user' ? 'text-white' : 'text-gray-800'}>
                  {m.content}
                </Text>
              </View>
            </View>
          ))}

          {isLoading && (
            <View className="mb-4">
              <View className="max-w-[80%] self-start rounded-2xl border border-gray-200 bg-white px-4 py-3">
                <Text className="mb-2 text-xs font-semibold text-gray-500">🤖 AI</Text>
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="#3b82f6" />
                  <Text className="ml-2 text-gray-500">Đang suy nghĩ...</Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View className="border-t border-gray-200 py-4">
          <View className="flex-row items-center rounded-full border border-gray-300 bg-white px-4 py-2">
            <TextInput
              className="flex-1 text-base"
              placeholder="Nhập tin nhắn..."
              value={input}
              onChangeText={setInput}
              onSubmitEditing={handleSend}
              autoFocus={false}
              multiline
              editable={!isLoading}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!input.trim() || isLoading}
              className={`ml-2 rounded-full px-4 py-2 ${
                input.trim() && !isLoading ? 'bg-blue-500' : 'bg-gray-300'
              }`}>
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text className={input.trim() ? 'font-semibold text-white' : 'text-gray-500'}>
                  Gửi
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
