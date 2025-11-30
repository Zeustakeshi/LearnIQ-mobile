import { db } from '@/lib/firebaseConfig';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Text, TouchableOpacity, View } from 'react-native';

export default function StatisticsWidget() {
    const router = useRouter();
    const { userId } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalTests: 0,
        averageScore: 0,
        streak: 0,
    });

    const scaleAnim = new Animated.Value(0);

    useEffect(() => {
        loadQuickStats();

        Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
        }).start();
    }, [userId]);

    const loadQuickStats = async () => {
        if (!userId) return;

        try {
            const historyQuery = query(
                collection(db, 'test_history'),
                where('student_id', '==', userId)
            );
            const historySnapshot = await getDocs(historyQuery);
            const testHistory = historySnapshot.docs.map(doc => doc.data());

            const totalTests = testHistory.length;
            const totalQuestions = testHistory.reduce((sum, test) => sum + test.total_questions, 0);
            const correctAnswers = testHistory.reduce((sum, test) => sum + test.correct_answers, 0);
            const averageScore = totalTests > 0
                ? Math.round((correctAnswers / totalQuestions) * 100)
                : 0;

            setStats({
                totalTests,
                averageScore,
                streak: totalTests, // Simplified streak calculation
            });
        } catch (error) {
            console.error('Error loading quick stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View className="mx-4 mb-4 bg-white rounded-2xl p-6 shadow-sm">
                <ActivityIndicator size="small" color="#3B82F6" />
            </View>
        );
    }

    return (
        <Animated.View
            style={{ transform: [{ scale: scaleAnim }] }}
            className="mx-4 mb-4"
        >
            <TouchableOpacity
                onPress={() => router.push('/statistics')}
                className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 shadow-lg"
                activeOpacity={0.8}
            >
                {/* Header */}
                <View className="flex-row items-center justify-between mb-4">
                    <View className="flex-row items-center">
                        <View className="bg-white/20 rounded-full p-2 mr-3">
                            <Ionicons name="stats-chart" size={24} color="#FFF" />
                        </View>
                        <Text className="text-white text-lg font-bold">
                            Thống Kê Học Tập
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color="#FFF" />
                </View>

                {/* Stats Grid */}
                <View className="flex-row justify-between">
                    {/* Total Tests */}
                    <View className="flex-1 bg-white/10 rounded-xl p-4 mr-2">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="clipboard-outline" size={16} color="#FFF" />
                            <Text className="text-white/80 text-xs ml-1">Bài kiểm tra</Text>
                        </View>
                        <Text className="text-white text-2xl font-bold">{stats.totalTests}</Text>
                    </View>

                    {/* Average Score */}
                    <View className="flex-1 bg-white/10 rounded-xl p-4 mx-1">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="trophy-outline" size={16} color="#FFF" />
                            <Text className="text-white/80 text-xs ml-1">Điểm TB</Text>
                        </View>
                        <Text className="text-white text-2xl font-bold">{stats.averageScore}%</Text>
                    </View>

                    {/* Streak */}
                    <View className="flex-1 bg-white/10 rounded-xl p-4 ml-2">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="flame-outline" size={16} color="#FFF" />
                            <Text className="text-white/80 text-xs ml-1">Chuỗi</Text>
                        </View>
                        <Text className="text-white text-2xl font-bold">{stats.streak}</Text>
                    </View>
                </View>

                {/* Footer */}
                <View className="mt-4 pt-4 border-t border-white/20">
                    <Text className="text-white/90 text-sm text-center">
                        Nhấn để xem chi tiết →
                    </Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}
