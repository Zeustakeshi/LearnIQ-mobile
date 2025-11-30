import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import {
    formatDateTime,
    formatTime,
    getAllTestAttempts,
    getGrade,
    TestAttempt,
} from '@/utils/testHistory';
import { useUser } from '@clerk/clerk-expo';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

const AllTestHistoryScreen = () => {
    const router = useRouter();
    const { user } = useUser();
    const [loading, setLoading] = useState(true);
    const [attempts, setAttempts] = useState<TestAttempt[]>([]);
    const [selectedCourse, setSelectedCourse] = useState<string>('all');

    useEffect(() => {
        const fetchHistory = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                const attemptsData = await getAllTestAttempts(user.id);
                setAttempts(attemptsData);
            } catch (error) {
                console.error('Error fetching test history:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [user?.id]);

    const handleViewAttempt = (attempt: TestAttempt) => {
        router.push({
            pathname: '/courses/[courseId]/test/[lessonId]/history',
            params: {
                courseId: attempt.course_id,
                lessonId: attempt.lesson_id,
            },
        });
    };

    // Get unique courses
    const courses = Array.from(new Set(attempts.map((a) => a.course_id)));
    const filteredAttempts =
        selectedCourse === 'all'
            ? attempts
            : attempts.filter((a) => a.course_id === selectedCourse);

    // Calculate statistics
    const totalAttempts = attempts.length;
    const averageScore =
        attempts.length > 0
            ? Math.round(
                (attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length) * 10
            ) / 10
            : 0;
    const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage)) : 0;
    const completedTests = new Set(attempts.map((a) => a.lesson_id)).size;

    if (loading) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Lịch sử làm bài</SceenHeaderBack>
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
                <SceenHeaderBack>Lịch sử làm bài</SceenHeaderBack>
                <View className="flex-1 items-center justify-center px-6">
                    <Feather name="file-text" size={64} color="#D1D5DB" />
                    <Text className="text-xl font-bold text-gray-700 text-center mt-4">
                        Chưa có lịch sử
                    </Text>
                    <Text className="text-base text-gray-500 mt-2 text-center">
                        Bạn chưa làm bài kiểm tra nào
                    </Text>
                    <Pressable
                        onPress={() => router.push('/(tabs)')}
                        className="mt-6 px-6 py-3 rounded-xl bg-blue-500"
                    >
                        <Text className="font-bold text-white">Khám phá khóa học</Text>
                    </Pressable>
                </View>
            </AppWrapper>
        );
    }

    return (
        <AppWrapper className="pt-12">
            <SceenHeaderBack>Lịch sử làm bài</SceenHeaderBack>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Attempts List */}
                <View className="px-4 mt-6 mb-6">
                    <Text className="text-lg font-bold text-gray-800 mb-4">
                        Lịch sử làm bài ({filteredAttempts.length})
                    </Text>

                    {filteredAttempts.map((attempt) => {
                        const grade = getGrade(attempt.percentage);

                        return (
                            <Pressable
                                key={attempt.id}
                                onPress={() => handleViewAttempt(attempt)}
                                className="mb-3"
                            >
                                <View className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                    {/* Header */}
                                    <View className="flex-row items-start justify-between mb-3">
                                        <View className="flex-1 mr-2">
                                            <Text className="text-base font-bold text-gray-800 mb-1">
                                                {attempt.test_name}
                                            </Text>
                                            <View
                                                className="px-2 py-1 rounded-full self-start"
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

                                        <View
                                            className="w-16 h-16 rounded-full items-center justify-center"
                                            style={{ backgroundColor: grade.color + '20' }}
                                        >
                                            <Text
                                                className="text-xl font-bold"
                                                style={{ color: grade.color }}
                                            >
                                                {attempt.percentage}%
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Score */}
                                    <View className="mb-3">
                                        <Text className="text-sm text-gray-600">
                                            {attempt.score}/{attempt.total_questions} câu đúng •{' '}
                                            {attempt.total_points}/{attempt.max_points} điểm
                                        </Text>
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

export default AllTestHistoryScreen;
