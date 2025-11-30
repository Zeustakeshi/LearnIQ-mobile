import { LessonAnswer, LessonQuestion } from '@/utils/getLessonDetail';
import Feather from '@expo/vector-icons/Feather';
import React, { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, Text, View } from 'react-native';

interface QuestionModalProps {
    visible: boolean;
    question: LessonQuestion;
    onAnswer: (answerId: string, isCorrect: boolean) => void;
    onTimeout: () => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({
    visible,
    question,
    onAnswer,
    onTimeout,
}) => {
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [timeLeft, setTimeLeft] = useState(question.duration);
    const [progressAnim] = useState(new Animated.Value(1));

    useEffect(() => {
        if (visible) {
            // Reset state khi modal mở
            setSelectedAnswer(null);
            setShowResult(false);
            setIsCorrect(false);
            setTimeLeft(question.duration);
            progressAnim.setValue(1);

            // Start countdown
            const interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        handleTimeout();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            // Animate progress bar
            Animated.timing(progressAnim, {
                toValue: 0,
                duration: question.duration * 1000,
                useNativeDriver: false,
            }).start();

            return () => clearInterval(interval);
        }
    }, [visible, question]);

    const handleTimeout = () => {
        setShowResult(true);
        setIsCorrect(false);
        setTimeout(() => {
            onTimeout();
        }, 2000);
    };

    const handleSelectAnswer = (answer: LessonAnswer) => {
        if (showResult) return;

        setSelectedAnswer(answer.id);
        setIsCorrect(answer.is_correct);
        setShowResult(true);

        setTimeout(() => {
            onAnswer(answer.id, answer.is_correct);
        }, 2000);
    };

    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
        >
            <View className="flex-1 bg-black/80 justify-center items-center px-6">
                <View className="bg-white rounded-3xl w-full max-w-md overflow-hidden">
                    {/* Header with timer */}
                    <View className="bg-blue-600 px-6 py-4">
                        <View className="flex-row items-center justify-between mb-3">
                            <View className="flex-row items-center gap-2">
                                <Feather name="help-circle" size={24} color="white" />
                                <Text className="text-white font-bold text-lg">
                                    Câu hỏi
                                </Text>
                            </View>
                            <View className="bg-white/20 px-3 py-1 rounded-full">
                                <Text className="text-white font-bold">
                                    {timeLeft}s
                                </Text>
                            </View>
                        </View>

                        {/* Progress bar */}
                        <View className="h-2 bg-white/20 rounded-full overflow-hidden">
                            <Animated.View
                                style={{
                                    width: progressWidth,
                                    height: '100%',
                                    backgroundColor: '#fff',
                                }}
                            />
                        </View>
                    </View>

                    {/* Question */}
                    <View className="px-6 py-6">
                        <Text className="text-lg font-bold text-gray-800 mb-4">
                            {question.question}
                        </Text>

                        {/* Answers */}
                        <View className="gap-3">
                            {question.answers.map((answer) => {
                                const isSelected = selectedAnswer === answer.id;
                                const showCorrect = showResult && answer.is_correct;
                                const showWrong = showResult && isSelected && !answer.is_correct;

                                return (
                                    <Pressable
                                        key={answer.id}
                                        onPress={() => handleSelectAnswer(answer)}
                                        disabled={showResult}
                                        className={`p-4 rounded-xl border-2 ${showCorrect
                                                ? 'bg-green-50 border-green-500'
                                                : showWrong
                                                    ? 'bg-red-50 border-red-500'
                                                    : isSelected
                                                        ? 'bg-blue-50 border-blue-500'
                                                        : 'bg-gray-50 border-gray-200'
                                            }`}
                                    >
                                        <View className="flex-row items-center justify-between">
                                            <Text
                                                className={`flex-1 font-semibold ${showCorrect
                                                        ? 'text-green-700'
                                                        : showWrong
                                                            ? 'text-red-700'
                                                            : isSelected
                                                                ? 'text-blue-700'
                                                                : 'text-gray-700'
                                                    }`}
                                            >
                                                {answer.content}
                                            </Text>
                                            {showCorrect && (
                                                <Feather
                                                    name="check-circle"
                                                    size={24}
                                                    color="#16A34A"
                                                />
                                            )}
                                            {showWrong && (
                                                <Feather
                                                    name="x-circle"
                                                    size={24}
                                                    color="#DC2626"
                                                />
                                            )}
                                        </View>
                                    </Pressable>
                                );
                            })}
                        </View>

                        {/* Result message */}
                        {showResult && (
                            <View
                                className={`mt-4 p-4 rounded-xl ${isCorrect ? 'bg-green-100' : 'bg-red-100'
                                    }`}
                            >
                                <View className="flex-row items-center gap-2">
                                    <Feather
                                        name={isCorrect ? 'check-circle' : 'x-circle'}
                                        size={20}
                                        color={isCorrect ? '#16A34A' : '#DC2626'}
                                    />
                                    <Text
                                        className={`font-bold ${isCorrect ? 'text-green-700' : 'text-red-700'
                                            }`}
                                    >
                                        {isCorrect
                                            ? '🎉 Chính xác! +1 cốc'
                                            : timeLeft === 0
                                                ? '⏰ Hết giờ!'
                                                : '❌ Sai rồi!'}
                                    </Text>
                                </View>
                            </View>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default QuestionModal;
