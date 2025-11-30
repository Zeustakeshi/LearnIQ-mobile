import MarkdownMessage from '@/components/MarkdownMessage';
import { GEMINI_CONFIG, ONBOARDING_PROMPT } from '@/config/geminiPrompts';
import { OnboardingUserInfo, updateStudentOnboarding } from '@/utils/updateStudentOnboarding';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList, KeyboardAvoidingView, Pressable,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
}

interface GeminiResponse {
    message: string;
    userInfo?: OnboardingUserInfo;
    isComplete?: boolean;
}

export default function ChatOnboardingScreen() {
    const router = useRouter();
    const { userId } = useAuth();
    const flatListRef = useRef<FlatList>(null);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: ONBOARDING_PROMPT.welcomeMessage,
            isUser: false,
            timestamp: new Date(),
        },
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [conversationHistory, setConversationHistory] = useState<string>('');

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

        // Scroll to bottom
        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);

        try {
            // Xây dựng lịch sử hội thoại
            const history = conversationHistory + `\nUser: ${userInput}`;

            // Gọi Gemini API trực tiếp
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
                                    text: `${ONBOARDING_PROMPT.systemPrompt}\n\nLịch sử hội thoại:\n${history}\n\nHãy trả lời người dùng.`,
                                },
                            ],
                        },
                    ],
                    generationConfig: ONBOARDING_PROMPT.config,
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Gemini API Error:', errorText);
                throw new Error(`Failed to get response from Gemini: ${response.status}`);
            }

            const data = await response.json();
            console.log('Gemini response:', JSON.stringify(data, null, 2));
            const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Xin lỗi, tôi không hiểu.';

            // Cập nhật lịch sử
            setConversationHistory(history + `\nAssistant: ${aiText}`);

            // Kiểm tra xem có phải là JSON response không
            let parsedResponse: GeminiResponse | null = null;
            try {
                // Tìm JSON trong response (có thể có text xung quanh)
                const jsonMatch = aiText.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    parsedResponse = JSON.parse(jsonMatch[0]);
                }
            } catch (e) {
                // Không phải JSON, xử lý như text bình thường
            }

            // Tạo AI message
            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: parsedResponse?.message || aiText,
                isUser: false,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, aiMessage]);

            // Nếu đã hoàn thành onboarding
            if (parsedResponse?.isComplete && parsedResponse?.userInfo && userId) {
                console.log('✅ Onboarding complete, saving user info...');

                // Lưu thông tin vào Firebase
                await updateStudentOnboarding(userId, parsedResponse.userInfo);

                // Chuyển sang màn hình home sau 2 giây
                setTimeout(() => {
                    router.replace('/(tabs)');
                }, 2000);
            }

            // Scroll to bottom
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        } catch (error) {
            console.error('Error sending message:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.',
                isUser: false,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderMessage = ({ item }: { item: Message }) => (
        <View
            className={`mb-4 flex-row ${item.isUser ? 'justify-end' : 'justify-start'}`}>
            {!item.isUser && (
                <View className="mr-2 h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                    <Ionicons name="sparkles" size={20} color="#3b82f6" />
                </View>
            )}
            <View
                className={`max-w-[75%] rounded-2xl px-4 py-3 ${item.isUser ? 'bg-primary' : 'bg-neutral-100'
                    }`}>
                {item.isUser ? (
                    <Text className="text-base text-white">
                        {item.text}
                    </Text>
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
                            Bạn học ảo AI
                        </Text>
                        <Text className="text-sm text-neutral-500">Đang hoạt động</Text>
                    </View>
                    <View className="h-10 w-10" />
                </View>
            </View>

            {/* Messages and Input */}
            <KeyboardAvoidingView
                behavior="padding"
                className="flex-1"
                keyboardVerticalOffset={90}>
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
                />

                {/* Input Area */}
                <View className="border-t border-neutral-200 bg-white px-4 py-4">
                    <View className="flex-row items-end gap-3">
                        <View className="flex-1 rounded-2xl border-2 border-neutral-200 bg-white px-4 py-2">
                            <TextInput
                                value={inputText}
                                onChangeText={setInputText}
                                placeholder="Nhập câu trả lời của bạn..."
                                placeholderTextColor="#9ca3af"
                                className="min-h-[48px] max-h-[120px] text-lg text-neutral-800"
                                style={{ fontSize: 17, lineHeight: 24 }}
                                multiline
                                maxLength={500}
                                editable={!isLoading}
                                returnKeyType="default"
                            />
                        </View>
                        <Pressable
                            onPress={handleSend}
                            disabled={inputText.trim() === '' || isLoading}
                            className={`h-14 w-14 items-center justify-center rounded-full ${inputText.trim() === '' || isLoading
                                ? 'bg-neutral-300'
                                : 'bg-primary'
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
