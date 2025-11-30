import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

interface OverviewTabProps {
    stats: any;
    chartConfig: any;
    formatTime: (seconds: number) => string;
}

export default function OverviewTab({ stats, chartConfig, formatTime }: OverviewTabProps) {
    const scaleAnims = useRef([
        new Animated.Value(0),
        new Animated.Value(0),
        new Animated.Value(0),
        new Animated.Value(0),
    ]).current;

    const hasRealData = stats.totalTests > 0;

    useEffect(() => {
        // Stagger animation for stat cards
        const animations = scaleAnims.map((anim, index) =>
            Animated.spring(anim, {
                toValue: 1,
                delay: index * 100,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            })
        );
        Animated.parallel(animations).start();
    }, []);

    const statCards = [
        {
            icon: 'clipboard-outline',
            label: 'Tổng Bài Kiểm Tra',
            value: stats.totalTests,
            color: '#3B82F6',
            bgColor: '#EFF6FF',
        },
        {
            icon: 'help-circle-outline',
            label: 'Tổng Câu Hỏi',
            value: stats.totalQuestions,
            color: '#10B981',
            bgColor: '#ECFDF5',
        },
        {
            icon: 'checkmark-circle-outline',
            label: 'Câu Trả Lời Đúng',
            value: stats.correctAnswers,
            color: '#F59E0B',
            bgColor: '#FFFBEB',
        },
        {
            icon: 'time-outline',
            label: 'Thời Gian Học',
            value: formatTime(stats.totalTimeSpent),
            color: '#8B5CF6',
            bgColor: '#F5F3FF',
        },
    ];

    return (
        <View className="p-6">
            {/* Demo Data Notice */}
            {!hasRealData && (
                <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex-row items-start">
                    <Ionicons name="information-circle" size={24} color="#3B82F6" />
                    <View className="flex-1 ml-3">
                        <Text className="text-blue-900 font-semibold mb-1">
                            Dữ liệu mẫu
                        </Text>
                        <Text className="text-blue-700 text-sm">
                            Đây là dữ liệu mẫu. Hãy hoàn thành bài kiểm tra để xem thống kê thực tế của bạn!
                        </Text>
                    </View>
                </View>
            )}

            {/* Stat Cards */}
            <View className="flex-row flex-wrap justify-between mb-6">
                {statCards.map((card, index) => (
                    <Animated.View
                        key={card.label}
                        style={{
                            transform: [{ scale: scaleAnims[index] }],
                        }}
                        className="w-[48%] mb-4"
                    >
                        <View className="bg-white rounded-2xl p-4 shadow-sm">
                            <View
                                className="w-12 h-12 rounded-full items-center justify-center mb-3"
                                style={{ backgroundColor: card.bgColor }}
                            >
                                <Ionicons name={card.icon as any} size={24} color={card.color} />
                            </View>
                            <Text className="text-2xl font-bold text-gray-900 mb-1">
                                {card.value}
                            </Text>
                            <Text className="text-sm text-gray-500">{card.label}</Text>
                        </View>
                    </Animated.View>
                ))}
            </View>

            {/* Average Score Card */}
            <LinearGradient
                colors={['#3B82F6', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="rounded-2xl p-6 mb-6"
                style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 }}
            >
                <View className="flex-row items-center justify-between">
                    <View>
                        <Text className="text-white text-lg mb-2">Điểm Trung Bình</Text>
                        <Text className="text-white text-5xl font-bold">
                            {stats.averageScore}%
                        </Text>
                    </View>
                    <View className="rounded-full p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                        <Ionicons name="trophy" size={48} color="#FFF" />
                    </View>
                </View>
                <View className="mt-4 rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                    <View
                        className="bg-white rounded-full h-2"
                        style={{ width: `${stats.averageScore}%` }}
                    />
                </View>
            </LinearGradient>

            {/* Weekly Progress Chart */}
            {stats.weeklyProgress.length > 0 && (
                <View className="bg-white rounded-2xl p-4 shadow-sm mb-6">
                    <Text className="text-lg font-bold text-gray-900 mb-4">
                        Tiến Độ 7 Ngày Qua
                    </Text>
                    <LineChart
                        data={{
                            labels: stats.weeklyProgress.map((d: any) => d.day),
                            datasets: [
                                {
                                    data: stats.weeklyProgress.map((d: any) => d.score || 0),
                                },
                            ],
                        }}
                        width={screenWidth - 80}
                        height={220}
                        chartConfig={{
                            ...chartConfig,
                            decimalPlaces: 0,
                        }}
                        bezier
                        style={{
                            borderRadius: 16,
                        }}
                        withDots={true}
                        withInnerLines={true}
                        withOuterLines={true}
                        withVerticalLabels={true}
                        withHorizontalLabels={true}
                    />
                </View>
            )}

            {/* Performance Insights */}
            <View className="bg-white rounded-2xl p-6 shadow-sm">
                <Text className="text-lg font-bold text-gray-900 mb-4">
                    Đánh Giá Hiệu Suất
                </Text>

                {stats.averageScore >= 80 && (
                    <View className="flex-row items-start mb-3">
                        <View className="bg-green-100 rounded-full p-2 mr-3">
                            <Ionicons name="trending-up" size={20} color="#10B981" />
                        </View>
                        <View className="flex-1">
                            <Text className="font-semibold text-gray-900">Xuất Sắc!</Text>
                            <Text className="text-gray-600 text-sm">
                                Bạn đang học rất tốt. Hãy tiếp tục phát huy!
                            </Text>
                        </View>
                    </View>
                )}

                {stats.averageScore >= 60 && stats.averageScore < 80 && (
                    <View className="flex-row items-start mb-3">
                        <View className="bg-yellow-100 rounded-full p-2 mr-3">
                            <Ionicons name="analytics" size={20} color="#F59E0B" />
                        </View>
                        <View className="flex-1">
                            <Text className="font-semibold text-gray-900">Khá Tốt!</Text>
                            <Text className="text-gray-600 text-sm">
                                Bạn đang tiến bộ. Hãy cố gắng thêm một chút nữa!
                            </Text>
                        </View>
                    </View>
                )}

                {stats.averageScore < 60 && (
                    <View className="flex-row items-start mb-3">
                        <View className="bg-red-100 rounded-full p-2 mr-3">
                            <Ionicons name="alert-circle" size={20} color="#EF4444" />
                        </View>
                        <View className="flex-1">
                            <Text className="font-semibold text-gray-900">Cần Cải Thiện</Text>
                            <Text className="text-gray-600 text-sm">
                                Đừng nản lòng! Hãy ôn tập thêm và thử lại.
                            </Text>
                        </View>
                    </View>
                )}

                <View className="flex-row items-start">
                    <View className="bg-blue-100 rounded-full p-2 mr-3">
                        <Ionicons name="bulb" size={20} color="#3B82F6" />
                    </View>
                    <View className="flex-1">
                        <Text className="font-semibold text-gray-900">Gợi Ý</Text>
                        <Text className="text-gray-600 text-sm">
                            Làm bài kiểm tra thường xuyên giúp bạn ghi nhớ kiến thức tốt hơn.
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}
