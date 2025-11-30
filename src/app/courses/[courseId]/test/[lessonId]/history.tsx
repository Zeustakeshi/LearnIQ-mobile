import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import {
    formatDateTime,
    formatTime,
    getGrade,
    getTestAttempts,
    getTestStatistics,
    TestAttempt,
    TestStatistics,
} from '@/utils/testHistory';
import { useUser } from '@clerk/clerk-expo';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

const TestHistoryScreen = () => {
    const { courseId, lessonId } = useLocalSearchParams<{ courseId: string; lessonId: string }>();
    const router = useRouter();
    const { user } = useUser();
    const [loading, setLoading] = useState(true);
    const [attempts, setAttempts] = useState<TestAttempt[]>([]);
    const [statistics, setStatistics] = useState<TestStatistics | null>(null);

    useEffect(() => {
        const fetchHistory = async () => {
            if (!lessonId || !user?.id) {
                setLoading(false);
                return;
            }

            try {
                const [attemptsData, statsData] = await Promise.all([
                    getTestAttempts(user.id, lessonId),
                    getTestStatistics(user.id, lessonId),
                ]);

                setAttempts(attemptsData);
                setStatistics(statsData);
            } catch (error) {
                console.error('Error fetching test history:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [lessonId, user?.id]);

    const handleViewAttempt = (attemptId: string) => {
        router.push({
            pathname: '/courses/[courseId]/test/[lessonId]/attempt/[attemptId]',
            params: {
                courseId,
                lessonId,
                attemptId,
            },
        });
    };

    const handleRetakeTest = () => {
        router.back();
    };

    if (loading) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Lịch sử bài kiểm tra</SceenHeaderBack>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="mt-4 text-gray-500">Đang tải lịch sử...</Text>
                </View>
            </AppWrapper>
        );
    }

    if (attempts.length === 0) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Lịch sử bài kiểm tra</SceenHeaderBack>
                <View className="flex-1 items-center justify-center px-6">
                    <Feather name="file-text" size={64} color="#D1D5DB" />
                    <Text className="text-xl font-bold text-gray-700 text-center mt-4">
                        Chưa có lịch sử
                    </Text>
                    <Text className="text-base text-gray-500 mt-2 text-center">
                        Bạn chưa làm bài kiểm tra này lần nào
                    </Text>
                    <Pressable
                        onPress={handleRetakeTest}
                        className="mt-6 px-6 py-3 rounded-xl bg-blue-500"
                    >
                        <Text className="font-bold text-white">Làm bài kiểm tra</Text>
                    </Pressable>
                </View>
            </AppWrapper>
        );
    }

    return (
        <AppWrapper className="pt-12">
            <SceenHeaderBack>Lịch sử bài kiểm tra</SceenHeaderBack>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Statistics Card */}
                {statistics && (
                    <View className="px-4 mt-4">
                        <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <Text className="text-lg font-bold text-gray-800 mb-4">
                                Thống kê tổng quan
                            </Text>

                            <View className="flex-row flex-wrap gap-4">
                                <View className="flex-1 min-w-[45%] bg-blue-50 rounded-xl p-4">
                                    <Text className="text-sm text-blue-600 mb-1">Tổng số lần</Text>
                                    <Text className="text-2xl font-bold text-blue-700">
                                        {statistics.total_attempts}
                                    </Text>
                                </View>

                                <View className="flex-1 min-w-[45%] bg-green-50 rounded-xl p-4">
                                    <Text className="text-sm text-green-600 mb-1">Điểm cao nhất</Text>
                                    <Text className="text-2xl font-bold text-green-700">
                                        {statistics.best_percentage}%
                                    </Text>
                                </View>

                                <View className="flex-1 min-w-[45%] bg-amber-50 rounded-xl p-4">
                                    <Text className="text-sm text-amber-600 mb-1">Điểm trung bình</Text>
                                    <Text className="text-2xl font-bold text-amber-700">
                                        {statistics.average_percentage}%
                                    </Text>
                                </View>

                                <View className="flex-1 min-w-[45%] bg-purple-50 rounded-xl p-4">
                                    <Text className="text-sm text-purple-600 mb-1">Lần gần nhất</Text>
                                    <Text className="text-2xl font-bold text-purple-700">
                                        {statistics.latest_percentage}%
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>
                )}

                {/* Retake Button */}
                <View className="px-4 mt-4">
                    <Pressable
                        onPress={handleRetakeTest}
                        className="py-4 rounded-xl bg-blue-500 flex-row items-center justify-center gap-2"
                    >
                        <Feather name="refresh-cw" size={18} color="white" />
                        <Text className="font-bold text-white">Làm lại bài kiểm tra</Text>
                    </Pressable>
                </View>

                {/* Attempts List */}
                <View className="px-4 mt-6 mb-6">
                    <Text className="text-lg font-bold text-gray-800 mb-4">
                        Lịch sử làm bài ({attempts.length})
                    </Text>

                    {attempts.map((attempt, index) => {
                        const isBest = attempt.id === statistics?.best_attempt_id;
                        const grade = getGrade(attempt.percentage);

                        return (
                            <Pressable
                                key={attempt.id}
                                onPress={() => handleViewAttempt(attempt.id)}
                                className="mb-3"
                            >
                                <View className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                    {/* Header */}
                                    <View className="flex-row items-center justify-between mb-3">
                                        <View className="flex-row items-center gap-2">
                                            <Text className="text-sm font-semibold text-gray-600">
                                                Lần {attempts.length - index}
                                            </Text>
                                            {isBest && (
                                                <View className="px-2 py-1 rounded-full bg-amber-100">
                                                    <Text className="text-xs font-bold text-amber-600">
                                                        ⭐ Tốt nhất
                                                    </Text>
                                                </View>
                                            )}
                                        </View>

                                        <View
                                            className="px-3 py-1 rounded-full"
                                            style={{ backgroundColor: grade.color + '20' }}
                                        >
                                            <Text
                                                className="text-xs font-bold"
                                                style={{ color: grade.color }}
                                            >
                                                {grade.grade} - {grade.label}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Score */}
                                    <View className="flex-row items-center gap-4 mb-3">
                                        <View
                                            className="w-16 h-16 rounded-full items-center justify-center"
                                            style={{ backgroundColor: grade.color + '20' }}
                                        >
                                            <Text
                                                className="text-2xl font-bold"
                                                style={{ color: grade.color }}
                                            >
                                                {attempt.percentage}%
                                            </Text>
                                        </View>

                                        <View className="flex-1">
                                            <Text className="text-base font-semibold text-gray-800">
                                                {attempt.score}/{attempt.total_questions} câu đúng
                                            </Text>
                                            <Text className="text-sm text-gray-600">
                                                {attempt.total_points}/{attempt.max_points} điểm
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Info */}
                                    <View className="flex-row items-center gap-4 pt-3 border-t border-gray-100">
                                        <View className="flex-row items-center gap-1">
                                            <Feather name="clock" size={14} color="#6B7280" />
                                            <Text className="text-xs text-gray-600">
                                                {formatTime(attempt.time_spent)}
                                            </Text>
                                        </View>

                                        <View className="flex-row items-center gap-1">
                                            <Feather name="calendar" size={14} color="#6B7280" />
                                            <Text className="text-xs text-gray-600">
                                                {formatDateTime(attempt.completed_at)}
                                            </Text>
                                        </View>

                                        {attempt.status === 'timeout' && (
                                            <View className="px-2 py-1 rounded-full bg-red-100">
                                                <Text className="text-xs font-semibold text-red-600">
                                                    Hết giờ
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* View Detail Arrow */}
                                    <View className="absolute right-4 top-1/2 -translate-y-1/2">
                                        <Feather name="chevron-right" size={20} color="#9CA3AF" />
                                    </View>
                                </View>
                            </Pressable>
                        );
                    })}
                </View>
            </ScrollView>
        </AppWrapper>
    );
};

export default TestHistoryScreen;
