import MarkdownMessage from '@/components/MarkdownMessage';
import { GEMINI_CONFIG, LESSON_CHAT_PROMPT } from '@/config/geminiPrompts';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Keyboard,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
}

interface LessonChatDrawerProps {
    visible: boolean;
    onClose: () => void;
    lessonName: string;
    lessonDescription: string;
}

const LessonChatDrawer: React.FC<LessonChatDrawerProps> = ({
    visible,
    onClose,
    lessonName,
    lessonDescription,
}) => {
    const flatListRef = useRef<FlatList>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [conversationHistory, setConversationHistory] = useState<string>('');

    // Khởi tạo tin nhắn chào mừng khi mở drawer
    useEffect(() => {
        if (visible && messages.length === 0) {
            const welcomeMessage: Message = {
                id: '1',
                text: LESSON_CHAT_PROMPT.welcomeMessage(lessonName),
                isUser: false,
                timestamp: new Date(),
            };
            setMessages([welcomeMessage]);
        }
    }, [visible, lessonName]);

    // Reset khi đóng drawer
    useEffect(() => {
        if (!visible) {
            setMessages([]);
            setInputText('');
            setConversationHistory('');
        }
    }, [visible]);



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
        Keyboard.dismiss();

        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);

        try {
            const systemPrompt = LESSON_CHAT_PROMPT.createSystemPrompt(lessonName, lessonDescription);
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
                    generationConfig: LESSON_CHAT_PROMPT.config,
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
        <View className={`mb-4 ${item.isUser ? 'items-end' : 'items-start'}`}>
            <View
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${item.isUser ? 'bg-blue-600' : 'bg-gray-100'
                    }`}
            >
                {item.isUser ? (
                    <Text className="text-base text-white">{item.text}</Text>
                ) : (
                    <MarkdownMessage content={item.text} />
                )}
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/50">
                <Pressable className="flex-1" onPress={onClose} />
                <View className="h-[85%] bg-white rounded-t-3xl">
                    {/* Header */}
                    <View className="border-b border-gray-200 px-4 py-4">
                        <View className="flex-row items-center justify-between">
                            <Text className="text-lg font-semibold text-gray-800">
                                Bạn học ảo AI
                            </Text>
                            <Pressable onPress={onClose} className="p-2">
                                <Ionicons name="close" size={24} color="#6B7280" />
                            </Pressable>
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
                        />
                    </View>

                    {/* Input Area */}
                    <View className="border-t border-gray-200 bg-white px-4 py-3">
                        <View className="flex-row items-center gap-2">
                            <View className="flex-1 bg-gray-100 rounded-2xl px-4 py-2">
                                <TextInput
                                    value={inputText}
                                    onChangeText={setInputText}
                                    placeholder="Hỏi về bài học..."
                                    placeholderTextColor="#9ca3af"
                                    className="text-base text-gray-800 min-h-[40px]"
                                    multiline
                                    maxLength={500}
                                    editable={!isLoading}
                                    returnKeyType="send"
                                    onSubmitEditing={handleSend}
                                />
                            </View>
                            <Pressable
                                onPress={handleSend}
                                disabled={inputText.trim() === '' || isLoading}
                                className={`rounded-full p-2.5 ${inputText.trim() === '' || isLoading
                                    ? 'bg-gray-300'
                                    : 'bg-blue-600'
                                    } active:opacity-80`}
                            >
                                {isLoading ? (
                                    <ActivityIndicator size="small" color="#ffffff" />
                                ) : (
                                    <Ionicons
                                        name="send"
                                        size={20}
                                        color={inputText.trim() === '' ? '#9CA3AF' : '#ffffff'}
                                    />
                                )}
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default LessonChatDrawer;
