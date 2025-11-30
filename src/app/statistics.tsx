import OverviewTab from '@/components/statistics/OverviewTabSimple';
import ProgressTab from '@/components/statistics/ProgressTab';
import SubjectsTab from '@/components/statistics/SubjectsTab';
import { db } from '@/lib/firebaseConfig';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Animated, ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface StatisticsData {
    totalTests: number;
    totalQuestions: number;
    correctAnswers: number;
    averageScore: number;
    totalTimeSpent: number;
    courseProgress: { courseName: string; progress: number }[];
    weeklyProgress: { day: string; score: number }[];
    subjectScores: { subject: string; score: number; color: string }[];
}

export default function StatisticsScreen() {
    const { userId } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<StatisticsData | null>(null);
    const [selectedTab, setSelectedTab] = useState<'overview' | 'progress' | 'subjects'>('overview');

    // Animation values
    const fadeAnim = new Animated.Value(0);
    const slideAnim = new Animated.Value(50);

    useEffect(() => {
        loadStatistics();

        // Start animations
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();
    }, [userId]);

    const loadStatistics = async () => {
        if (!userId) return;

        try {
            setLoading(true);

            // Fetch test history
            const historyQuery = query(
                collection(db, 'test_history'),
                where('student_id', '==', userId)
            );
            const historySnapshot = await getDocs(historyQuery);
            const testHistory = historySnapshot.docs.map(doc => doc.data());

            // Fetch lesson progress
            const progressQuery = query(
                collection(db, 'lesson_progress'),
                where('student_id', '==', userId)
            );
            const progressSnapshot = await getDocs(progressQuery);
            const lessonProgress = progressSnapshot.docs.map(doc => doc.data());

            // Calculate statistics
            const totalTests = testHistory.length;
            const totalQuestions = testHistory.reduce((sum, test) => sum + test.total_questions, 0);
            const correctAnswers = testHistory.reduce((sum, test) => sum + test.correct_answers, 0);
            const averageScore = totalTests > 0
                ? Math.round((correctAnswers / totalQuestions) * 100)
                : 0;
            const totalTimeSpent = testHistory.reduce((sum, test) => sum + (test.time_spent || 0), 0);

            // Weekly progress (last 7 days)
            const weeklyProgress = calculateWeeklyProgress(testHistory);

            // Subject scores
            const subjectScores = calculateSubjectScores(testHistory);

            // Course progress
            const courseProgress = await calculateCourseProgress(userId);

            setStats({
                totalTests,
                totalQuestions,
                correctAnswers,
                averageScore,
                totalTimeSpent,
                courseProgress,
                weeklyProgress,
                subjectScores,
            });
        } catch (error) {
            console.error('Error loading statistics:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateWeeklyProgress = (testHistory: any[]) => {
        const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        const today = new Date();
        const weekData = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dayTests = testHistory.filter(test => {
                const testDate = new Date(test.completed_at);
                return testDate.toDateString() === date.toDateString();
            });

            const avgScore = dayTests.length > 0
                ? dayTests.reduce((sum, test) => sum + test.score, 0) / dayTests.length
                : 0;

            weekData.push({
                day: days[date.getDay()],
                score: Math.round(avgScore),
            });
        }

        return weekData;
    };

    const calculateSubjectScores = (testHistory: any[]) => {
        const subjects: { [key: string]: { total: number; count: number; color: string } } = {};
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];

        testHistory.forEach(test => {
            const subject = test.lesson_name?.split(' ')[0] || 'Other';
            if (!subjects[subject]) {
                subjects[subject] = {
                    total: 0,
                    count: 0,
                    color: colors[Object.keys(subjects).length % colors.length]
                };
            }
            subjects[subject].total += test.score;
            subjects[subject].count += 1;
        });

        return Object.entries(subjects).map(([subject, data]) => ({
            subject,
            score: Math.round(data.total / data.count),
            color: data.color,
        }));
    };

    const calculateCourseProgress = async (userId: string) => {
        try {
            const membersQuery = query(
                collection(db, 'course_members'),
                where('student_id', '==', userId)
            );
            const membersSnapshot = await getDocs(membersQuery);

            const progressData = await Promise.all(
                membersSnapshot.docs.map(async (memberDoc) => {
                    const member = memberDoc.data();
                    const courseDoc = await getDocs(
                        query(collection(db, 'courses'), where('__name__', '==', member.course_id))
                    );
                    const courseName = courseDoc.docs[0]?.data()?.name || 'Unknown';

                    return {
                        courseName,
                        progress: member.completion_percentage || 0,
                    };
                })
            );

            return progressData;
        } catch (error) {
            console.error('Error calculating course progress:', error);
            return [];
        }
    };

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        if (hours > 0) return `${hours}h ${minutes}m`;
        return `${minutes}m`;
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-gray-50">
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="mt-4 text-gray-600">Đang tải thống kê...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Use mock data if no real data available
    const displayStats = stats || {
        totalTests: 12,
        totalQuestions: 60,
        correctAnswers: 45,
        averageScore: 75,
        totalTimeSpent: 3600, // 1 hour
        courseProgress: [
            { courseName: 'JavaScript Cơ Bản', progress: 65 },
            { courseName: 'React Native', progress: 45 },
            { courseName: 'Python Nâng Cao', progress: 80 },
            { courseName: 'Node.js Backend', progress: 30 },
        ],
        weeklyProgress: [
            { day: 'CN', score: 70 },
            { day: 'T2', score: 75 },
            { day: 'T3', score: 80 },
            { day: 'T4', score: 65 },
            { day: 'T5', score: 85 },
            { day: 'T6', score: 78 },
            { day: 'T7', score: 82 },
        ],
        subjectScores: [
            { subject: 'JavaScript', score: 85, color: '#FF6B6B' },
            { subject: 'React', score: 72, color: '#4ECDC4' },
            { subject: 'Python', score: 90, color: '#45B7D1' },
            { subject: 'Node', score: 68, color: '#FFA07A' },
            { subject: 'HTML', score: 95, color: '#98D8C8' },
        ],
    };

    const chartConfig = {
        backgroundGradientFrom: '#ffffff',
        backgroundGradientTo: '#ffffff',
        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
        strokeWidth: 2,
        barPercentage: 0.7,
        useShadowColorFromDataset: false,
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            {/* Header */}
            <View className="bg-white px-6 py-4 border-b border-gray-200">
                <View className="flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#1F2937" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900">Thống Kê Học Tập</Text>
                    <View style={{ width: 24 }} />
                </View>
            </View>

            {/* Tabs */}
            <View className="bg-white px-6 py-3 flex-row border-b border-gray-200">
                <TouchableOpacity
                    onPress={() => setSelectedTab('overview')}
                    className={`flex-1 py-2 rounded-lg mr-2 ${selectedTab === 'overview' ? 'bg-blue-500' : 'bg-gray-100'
                        }`}
                >
                    <Text
                        className={`text-center font-semibold ${selectedTab === 'overview' ? 'text-white' : 'text-gray-600'
                            }`}
                    >
                        Tổng Quan
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => setSelectedTab('progress')}
                    className={`flex-1 py-2 rounded-lg mr-2 ${selectedTab === 'progress' ? 'bg-blue-500' : 'bg-gray-100'
                        }`}
                >
                    <Text
                        className={`text-center font-semibold ${selectedTab === 'progress' ? 'text-white' : 'text-gray-600'
                            }`}
                    >
                        Tiến Độ
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => setSelectedTab('subjects')}
                    className={`flex-1 py-2 rounded-lg ${selectedTab === 'subjects' ? 'bg-blue-500' : 'bg-gray-100'
                        }`}
                >
                    <Text
                        className={`text-center font-semibold ${selectedTab === 'subjects' ? 'text-white' : 'text-gray-600'
                            }`}
                    >
                        Môn Học
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <Animated.View
                    style={{
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    }}
                >
                    {selectedTab === 'overview' && (
                        <OverviewTab stats={displayStats} chartConfig={chartConfig} formatTime={formatTime} />
                    )}
                    {selectedTab === 'progress' && (
                        <ProgressTab stats={displayStats} chartConfig={chartConfig} />
                    )}
                    {selectedTab === 'subjects' && (
                        <SubjectsTab stats={displayStats} chartConfig={chartConfig} />
                    )}
                </Animated.View>
            </ScrollView>
        </SafeAreaView>
    );
}
