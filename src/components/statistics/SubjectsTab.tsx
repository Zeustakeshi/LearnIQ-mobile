import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

interface SubjectsTabProps {
    stats: any;
    chartConfig: any;
}

export default function SubjectsTab({ stats, chartConfig }: SubjectsTabProps) {
    const hasRealData = stats.totalTests > 0;
    const barAnims = useRef(
        stats.subjectScores.map(() => new Animated.Value(0))
    ).current;

    useEffect(() => {
        const animations = stats.subjectScores.map((subject: any, index: number) =>
            Animated.timing(barAnims[index], {
                toValue: 1,
                duration: 800,
                delay: index * 150,
                useNativeDriver: false,
            })
        );
        Animated.parallel(animations).start();
    }, []);

    const getSubjectIcon = (subject: string) => {
        const icons: { [key: string]: any } = {
            JavaScript: 'logo-javascript',
            React: 'logo-react',
            Python: 'logo-python',
            Node: 'logo-nodejs',
            HTML: 'logo-html5',
            CSS: 'logo-css3',
        };
        return icons[subject] || 'book-outline';
    };

    const getPerformanceLevel = (score: number) => {
        if (score >= 80) return { label: 'Xuất sắc', color: '#10B981', icon: 'trophy' };
        if (score >= 60) return { label: 'Khá tốt', color: '#F59E0B', icon: 'star' };
        return { label: 'Cần cải thiện', color: '#EF4444', icon: 'alert-circle' };
    };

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
                            Đây là điểm mẫu. Làm bài kiểm tra để xem điểm thực tế của bạn!
                        </Text>
                    </View>
                </View>
            )}

            {/* Pie Chart */}
            {stats.subjectScores.length > 0 && (
                <View className="bg-white rounded-2xl p-4 mb-6 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-4">
                        Phân Bố Điểm Theo Môn
                    </Text>
                    <PieChart
                        data={stats.subjectScores.map((subject: any) => ({
                            name: subject.subject,
                            score: subject.score,
                            color: subject.color,
                            legendFontColor: '#6B7280',
                            legendFontSize: 12,
                        }))}
                        width={screenWidth - 80}
                        height={220}
                        chartConfig={chartConfig}
                        accessor="score"
                        backgroundColor="transparent"
                        paddingLeft="15"
                        absolute
                        style={{
                            borderRadius: 16,
                        }}
                    />
                </View>
            )}

            {/* Bar Chart */}
            {stats.subjectScores.length > 0 && (
                <View className="bg-white rounded-2xl p-4 mb-6 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-4">
                        So Sánh Điểm Các Môn
                    </Text>
                    <BarChart
                        data={{
                            labels: stats.subjectScores.map((s: any) =>
                                s.subject.length > 8
                                    ? s.subject.substring(0, 8) + '...'
                                    : s.subject
                            ),
                            datasets: [
                                {
                                    data: stats.subjectScores.map((s: any) => s.score),
                                },
                            ],
                        }}
                        width={screenWidth - 80}
                        height={220}
                        yAxisLabel=""
                        yAxisSuffix="%"
                        chartConfig={{
                            ...chartConfig,
                            decimalPlaces: 0,
                            barPercentage: 0.7,
                        }}
                        style={{
                            borderRadius: 16,
                        }}
                        showValuesOnTopOfBars
                        fromZero
                    />
                </View>
            )}

            {/* Subject Details */}
            <View className="bg-white rounded-2xl p-6 shadow-sm mb-6">
                <Text className="text-lg font-bold text-gray-900 mb-4">
                    Chi Tiết Từng Môn
                </Text>

                {stats.subjectScores.map((subject: any, index: number) => {
                    const performance = getPerformanceLevel(subject.score);

                    return (
                        <Animated.View
                            key={index}
                            style={{
                                opacity: barAnims[index],
                                transform: [
                                    {
                                        translateX: barAnims[index].interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [-50, 0],
                                        }),
                                    },
                                ],
                            }}
                            className="mb-4"
                        >
                            <View className="flex-row items-center justify-between mb-2">
                                <View className="flex-row items-center flex-1">
                                    <View
                                        className="w-10 h-10 rounded-full items-center justify-center mr-3"
                                        style={{ backgroundColor: subject.color + '20' }}
                                    >
                                        <Ionicons
                                            name={getSubjectIcon(subject.subject)}
                                            size={20}
                                            color={subject.color}
                                        />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="font-semibold text-gray-900">
                                            {subject.subject}
                                        </Text>
                                        <View className="flex-row items-center mt-1">
                                            <Ionicons
                                                name={performance.icon as any}
                                                size={14}
                                                color={performance.color}
                                            />
                                            <Text
                                                className="text-xs ml-1"
                                                style={{ color: performance.color }}
                                            >
                                                {performance.label}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                                <Text
                                    className="text-2xl font-bold"
                                    style={{ color: subject.color }}
                                >
                                    {subject.score}%
                                </Text>
                            </View>

                            <View className="bg-gray-200 rounded-full h-2 overflow-hidden">
                                <Animated.View
                                    className="h-2 rounded-full"
                                    style={{
                                        backgroundColor: subject.color,
                                        width: barAnims[index].interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0%', `${subject.score}%`],
                                        }),
                                    }}
                                />
                            </View>
                        </Animated.View>
                    );
                })}
            </View>

            {/* Best & Worst Subjects */}
            {stats.subjectScores.length > 0 && (
                <View className="flex-row justify-between">
                    {/* Best Subject */}
                    <View className="flex-1 bg-green-50 rounded-2xl p-4 mr-2 border border-green-200">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="trending-up" size={20} color="#10B981" />
                            <Text className="text-green-700 font-semibold ml-2">
                                Môn Giỏi Nhất
                            </Text>
                        </View>
                        {(() => {
                            const best = stats.subjectScores.reduce((prev: any, curr: any) =>
                                curr.score > prev.score ? curr : prev
                            );
                            return (
                                <>
                                    <Text className="text-gray-900 font-bold text-lg">
                                        {best.subject}
                                    </Text>
                                    <Text className="text-green-600 font-bold text-2xl">
                                        {best.score}%
                                    </Text>
                                </>
                            );
                        })()}
                    </View>

                    {/* Worst Subject */}
                    <View className="flex-1 bg-red-50 rounded-2xl p-4 ml-2 border border-red-200">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="trending-down" size={20} color="#EF4444" />
                            <Text className="text-red-700 font-semibold ml-2">
                                Cần Cải Thiện
                            </Text>
                        </View>
                        {(() => {
                            const worst = stats.subjectScores.reduce((prev: any, curr: any) =>
                                curr.score < prev.score ? curr : prev
                            );
                            return (
                                <>
                                    <Text className="text-gray-900 font-bold text-lg">
                                        {worst.subject}
                                    </Text>
                                    <Text className="text-red-600 font-bold text-2xl">
                                        {worst.score}%
                                    </Text>
                                </>
                            );
                        })()}
                    </View>
                </View>
            )}
        </View>
    );
}
