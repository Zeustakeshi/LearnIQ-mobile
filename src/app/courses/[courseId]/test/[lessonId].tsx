import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import { getLessonDetail, LessonDetailData } from '@/utils/getLessonDetail';
import { saveTestAttempt, TestAnswer } from '@/utils/testHistory';
import { updateLessonReward, updateQuestionAttempt } from '@/utils/updateLessonReward';
import { useUser } from '@clerk/clerk-expo';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';

interface Answer {
    id: string;
    content: string;
    is_correct: boolean;
}

const TestScreen = () => {
    const { courseId, lessonId } = useLocalSearchParams<{ courseId: string; lessonId: string }>();
    const router = useRouter();
    const { user } = useUser();
    const [loading, setLoading] = useState(true);
    const [lessonData, setLessonData] = useState<LessonDetailData | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const startTimeRef = useRef<string>(new Date().toISOString());

    // Fetch lesson data
    useEffect(() => {
        const fetchLessonDetail = async () => {
            if (!lessonId || !user?.id) {
                setLoading(false);
                return;
            }

            try {
                const data = await getLessonDetail(lessonId, user.id);
                if (!data) {
                    Alert.alert('Lỗi', 'Không tìm thấy bài kiểm tra');
                    router.back();
                    return;
                }
                if (data.type !== 'test') {
                    Alert.alert('Lỗi', 'Đây không phải là bài kiểm tra');
                    router.back();
                    return;
                }
                setLessonData(data);
                // Set initial time (duration in seconds)
                setTimeRemaining(data.duration);
            } catch (error) {
                console.error('Error fetching test detail:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLessonDetail();
    }, [lessonId, user?.id]);

    // Countdown timer
    useEffect(() => {
        if (timeRemaining <= 0 || isSubmitted) return;

        const timer = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    handleSubmitTest();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining, isSubmitted]);

    const handleSelectAnswer = (questionId: string, answerId: string) => {
        if (isSubmitted) return;
        setSelectedAnswers((prev) => ({
            ...prev,
            [questionId]: answerId,
        }));
    };

    const handleSubmitTest = async () => {
        if (!lessonData || !user?.id || !courseId) return;

        // Calculate score and prepare answers
        let correctCount = 0;
        let totalPoints = 0;
        const testAnswers: TestAnswer[] = [];

        lessonData.questions.forEach((question) => {
            const selectedAnswerId = selectedAnswers[question.id];
            if (selectedAnswerId) {
                const selectedAnswer = question.answers.find((a) => a.id === selectedAnswerId);
                const isCorrect = selectedAnswer?.is_correct || false;
                const pointsEarned = isCorrect ? question.points : 0;

                if (isCorrect) {
                    correctCount++;
                    totalPoints += question.points;
                }

                testAnswers.push({
                    question_id: question.id,
                    answer_id: selectedAnswerId,
                    is_correct: isCorrect,
                    points_earned: pointsEarned,
                });
            }
        });

        setScore(correctCount);
        setIsSubmitted(true);

        // Calculate time spent
        const timeSpent = lessonData.duration - timeRemaining;
        const maxPoints = lessonData.questions.reduce((sum, q) => sum + q.points, 0);

        // Save test attempt to history
        try {
            await saveTestAttempt(user.id, lessonId, courseId, {
                test_name: lessonData.name,
                total_questions: lessonData.questions.length,
                score: correctCount,
                total_points: totalPoints,
                max_points: maxPoints,
                time_limit: lessonData.duration,
                time_spent: timeSpent,
                answers: testAnswers,
                status: timeRemaining > 0 ? 'completed' : 'timeout',
                started_at: startTimeRef.current,
            });
        } catch (error) {
            console.error('Error saving test attempt:', error);
        }

        // Update Firebase (existing logic)
        if (totalPoints > 0) {
            await updateLessonReward(user.id, lessonId, courseId, totalPoints);
        }
        // Update question attempts count
        const questionsAnswered = Object.keys(selectedAnswers).length;
        if (questionsAnswered > 0) {
            await updateQuestionAttempt(user.id, lessonId, questionsAnswered);
        }

        // Refresh lesson data
        const updatedData = await getLessonDetail(lessonId, user.id);
        if (updatedData) {
            setLessonData(updatedData);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Bài kiểm tra</SceenHeaderBack>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="mt-4 text-gray-500">Đang tải bài kiểm tra...</Text>
                </View>
            </AppWrapper>
        );
    }

    if (!lessonData) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Bài kiểm tra</SceenHeaderBack>
                <View className="flex-1 items-center justify-center px-6">
                    <Text className="text-xl font-bold text-gray-700 text-center">
                        Không tìm thấy bài kiểm tra
                    </Text>
                </View>
            </AppWrapper>
        );
    }

    const currentQuestion = lessonData.questions[currentQuestionIndex];
    const totalQuestions = lessonData.questions.length;
    const answeredCount = Object.keys(selectedAnswers).length;

    return (
        <AppWrapper className="pt-12">
            <SceenHeaderBack>Bài kiểm tra</SceenHeaderBack>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Header Info */}
                <View className="px-4 mt-4">
                    <Text className="text-2xl font-bold text-gray-800 mb-2">
                        {lessonData.name}
                    </Text>
                    <Text className="text-gray-600 mb-4">
                        {lessonData.description}
                    </Text>

                    {/* Timer and Progress */}
                    <View className="flex-row items-center justify-between mb-4">
                        <View className={`px-4 py-2 rounded-xl ${timeRemaining < 60 ? 'bg-red-100' : 'bg-blue-100'}`}>
                            <View className="flex-row items-center gap-2">
                                <Feather
                                    name="clock"
                                    size={18}
                                    color={timeRemaining < 60 ? '#DC2626' : '#3B82F6'}
                                />
                                <Text className={`font-bold ${timeRemaining < 60 ? 'text-red-600' : 'text-blue-600'}`}>
                                    {formatTime(timeRemaining)}
                                </Text>
                            </View>
                        </View>

                        <View className="px-4 py-2 rounded-xl bg-gray-100">
                            <Text className="font-semibold text-gray-700">
                                {answeredCount}/{totalQuestions} câu
                            </Text>
                        </View>
                    </View>

                    {/* Progress Bar */}
                    <View className="h-2 bg-gray-200 rounded-full mb-6">
                        <View
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
                        />
                    </View>
                </View>

                {!isSubmitted ? (
                    <>
                        {/* Question */}
                        {currentQuestion && (
                            <View className="px-4 mb-6">
                                <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                    <View className="flex-row items-center justify-between mb-4">
                                        <Text className="text-sm font-semibold text-blue-600">
                                            Câu {currentQuestionIndex + 1}/{totalQuestions}
                                        </Text>
                                        <View className="px-3 py-1 rounded-full bg-amber-100">
                                            <Text className="text-xs font-semibold text-amber-600">
                                                {currentQuestion.points} điểm
                                            </Text>
                                        </View>
                                    </View>

                                    <Text className="text-lg font-bold text-gray-800 mb-4">
                                        {currentQuestion.question}
                                    </Text>

                                    {/* Answers */}
                                    <View className="gap-3">
                                        {currentQuestion.answers.map((answer) => {
                                            const isSelected = selectedAnswers[currentQuestion.id] === answer.id;
                                            return (
                                                <Pressable
                                                    key={answer.id}
                                                    onPress={() => handleSelectAnswer(currentQuestion.id, answer.id)}
                                                    className={`p-4 rounded-xl border-2 ${isSelected
                                                        ? 'border-blue-500 bg-blue-50'
                                                        : 'border-gray-200 bg-white'
                                                        }`}
                                                >
                                                    <View className="flex-row items-center gap-3">
                                                        <View
                                                            className={`w-6 h-6 rounded-full border-2 items-center justify-center ${isSelected
                                                                ? 'border-blue-500 bg-blue-500'
                                                                : 'border-gray-300'
                                                                }`}
                                                        >
                                                            {isSelected && (
                                                                <Feather name="check" size={14} color="white" />
                                                            )}
                                                        </View>
                                                        <Text
                                                            className={`flex-1 text-base ${isSelected ? 'text-blue-900 font-semibold' : 'text-gray-700'
                                                                }`}
                                                        >
                                                            {answer.content}
                                                        </Text>
                                                    </View>
                                                </Pressable>
                                            );
                                        })}
                                    </View>
                                </View>
                            </View>
                        )}

                        {/* Navigation */}
                        <View className="px-4 mb-6">
                            <View className="flex-row gap-3">
                                <Pressable
                                    onPress={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                                    disabled={currentQuestionIndex === 0}
                                    className={`flex-1 py-4 rounded-xl flex-row items-center justify-center gap-2 ${currentQuestionIndex === 0 ? 'bg-gray-100' : 'bg-blue-50'
                                        }`}
                                >
                                    <Feather
                                        name="arrow-left"
                                        size={18}
                                        color={currentQuestionIndex === 0 ? '#9CA3AF' : '#3B82F6'}
                                    />
                                    <Text
                                        className={`font-semibold ${currentQuestionIndex === 0 ? 'text-gray-400' : 'text-blue-600'
                                            }`}
                                    >
                                        Câu trước
                                    </Text>
                                </Pressable>

                                {currentQuestionIndex < totalQuestions - 1 ? (
                                    <Pressable
                                        onPress={() => setCurrentQuestionIndex((prev) => prev + 1)}
                                        className="flex-1 py-4 rounded-xl flex-row items-center justify-center gap-2 bg-blue-50"
                                    >
                                        <Text className="font-semibold text-blue-600">Câu sau</Text>
                                        <Feather name="arrow-right" size={18} color="#3B82F6" />
                                    </Pressable>
                                ) : (
                                    <Pressable
                                        onPress={handleSubmitTest}
                                        className="flex-1 py-4 rounded-xl bg-green-500 items-center justify-center"
                                    >
                                        <Text className="font-bold text-white">Nộp bài</Text>
                                    </Pressable>
                                )}
                            </View>
                        </View>

                        {/* Question Grid */}
                        <View className="px-4 mb-6">
                            <Text className="text-sm font-semibold text-gray-700 mb-3">
                                Danh sách câu hỏi
                            </Text>
                            <View className="flex-row flex-wrap gap-2">
                                {lessonData.questions.map((q, index) => {
                                    const isAnswered = !!selectedAnswers[q.id];
                                    const isCurrent = index === currentQuestionIndex;
                                    return (
                                        <Pressable
                                            key={q.id}
                                            onPress={() => setCurrentQuestionIndex(index)}
                                            className={`w-12 h-12 rounded-xl items-center justify-center ${isCurrent
                                                ? 'bg-blue-500'
                                                : isAnswered
                                                    ? 'bg-green-100 border-2 border-green-500'
                                                    : 'bg-gray-100'
                                                }`}
                                        >
                                            <Text
                                                className={`font-bold ${isCurrent
                                                    ? 'text-white'
                                                    : isAnswered
                                                        ? 'text-green-700'
                                                        : 'text-gray-500'
                                                    }`}
                                            >
                                                {index + 1}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </View>
                    </>
                ) : (
                    /* Result Screen */
                    <View className="px-4 mb-6">
                        <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <View className="items-center mb-6">
                                <View className="w-24 h-24 rounded-full bg-blue-100 items-center justify-center mb-4">
                                    <Text className="text-4xl font-bold text-blue-600">
                                        {score}/{totalQuestions}
                                    </Text>
                                </View>
                                <Text className="text-2xl font-bold text-gray-800 mb-2">
                                    Hoàn thành bài kiểm tra!
                                </Text>
                                <Text className="text-gray-600 text-center">
                                    Bạn đã trả lời đúng {score} trên {totalQuestions} câu hỏi
                                </Text>
                            </View>

                            {/* Score Details */}
                            <View className="bg-gray-50 rounded-xl p-4 mb-6">
                                <View className="flex-row items-center justify-between mb-2">
                                    <Text className="text-gray-600">Điểm số</Text>
                                    <Text className="font-bold text-gray-800">
                                        {Math.round((score / totalQuestions) * 100)}%
                                    </Text>
                                </View>
                                <View className="flex-row items-center justify-between mb-2">
                                    <Text className="text-gray-600">Câu đúng</Text>
                                    <Text className="font-bold text-green-600">{score}</Text>
                                </View>
                                <View className="flex-row items-center justify-between">
                                    <Text className="text-gray-600">Câu sai</Text>
                                    <Text className="font-bold text-red-600">{totalQuestions - score}</Text>
                                </View>
                            </View>

                            {/* Review Answers */}
                            <Text className="text-lg font-bold text-gray-800 mb-4">
                                Xem lại đáp án
                            </Text>

                            {lessonData.questions.map((question, index) => {
                                const selectedAnswerId = selectedAnswers[question.id];
                                const selectedAnswer = question.answers.find((a) => a.id === selectedAnswerId);
                                const correctAnswer = question.answers.find((a) => a.is_correct);
                                const isCorrect = selectedAnswer?.is_correct;

                                return (
                                    <View key={question.id} className="mb-4 pb-4 border-b border-gray-200">
                                        <View className="flex-row items-start gap-2 mb-2">
                                            <View
                                                className={`w-6 h-6 rounded-full items-center justify-center ${isCorrect ? 'bg-green-500' : 'bg-red-500'
                                                    }`}
                                            >
                                                <Feather
                                                    name={isCorrect ? 'check' : 'x'}
                                                    size={14}
                                                    color="white"
                                                />
                                            </View>
                                            <Text className="flex-1 font-semibold text-gray-800">
                                                Câu {index + 1}: {question.question}
                                            </Text>
                                        </View>

                                        {selectedAnswer && (
                                            <Text className={`text-sm ml-8 mb-1 ${isCorrect ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                Bạn chọn: {selectedAnswer.content}
                                            </Text>
                                        )}

                                        {!isCorrect && correctAnswer && (
                                            <Text className="text-sm text-green-600 ml-8">
                                                Đáp án đúng: {correctAnswer.content}
                                            </Text>
                                        )}
                                    </View>
                                );
                            })}

                            {/* Action Buttons */}
                            <View className="gap-3 mt-4">
                                <Pressable
                                    onPress={() => {
                                        router.push({
                                            pathname: '/courses/[courseId]/test/[lessonId]/history',
                                            params: { courseId, lessonId },
                                        });
                                    }}
                                    className="py-4 rounded-xl bg-purple-500 flex-row items-center justify-center gap-2"
                                >
                                    <Feather name="clock" size={18} color="white" />
                                    <Text className="font-bold text-white">Xem lịch sử làm bài</Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => router.back()}
                                    className="py-4 rounded-xl bg-blue-500 items-center"
                                >
                                    <Text className="font-bold text-white">Quay lại khóa học</Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>
        </AppWrapper>
    );
};

export default TestScreen;
