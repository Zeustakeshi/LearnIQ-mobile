import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Text, View } from 'react-native';
import { ProgressChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

interface ProgressTabProps {
    stats: any;
    chartConfig: any;
}

export default function ProgressTab({ stats, chartConfig }: ProgressTabProps) {
    const hasRealData = stats.totalTests > 0;
    const progressAnims = useRef(
        stats.courseProgress.map(() => new Animated.Value(0))
    ).current;

    useEffect(() => {
        const animations = stats.courseProgress.map((course: any, index: number) =>
            Animated.timing(progressAnims[index], {
                toValue: course.progress / 100,
                duration: 1000,
                delay: index * 200,
                useNativeDriver: false,
            })
        );
        Animated.parallel(animations).start();
    }, []);

    const overallProgress = stats.courseProgress.length > 0
        ? stats.courseProgress.reduce((sum: number, c: any) => sum + c.progress, 0) / stats.courseProgress.length
        : 0;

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
                            Đây là tiến độ mẫu. Tham gia khóa học để xem tiến độ thực tế!
                        </Text>
                    </View>
                </View>
            )}

            {/* Overall Progress */}
            <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
                <Text className="text-lg font-bold text-gray-900 mb-4">
                    Tiến Độ Tổng Thể
                </Text>

                <ProgressChart
                    data={{
                        labels: stats.courseProgress.map((c: any) =>
                            c.courseName.length > 10
                                ? c.courseName.substring(0, 10) + '...'
                                : c.courseName
                        ),
                        data: stats.courseProgress.map((c: any) => c.progress / 100),
                    }}
                    width={screenWidth - 80}
                    height={220}
                    strokeWidth={16}
                    radius={32}
                    chartConfig={{
                        ...chartConfig,
                        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                    }}
                    hideLegend={false}
                    style={{
                        borderRadius: 16,
                    }}
                />
            </View>

            {/* Course Progress List */}
            <View className="bg-white rounded-2xl p-6 shadow-sm mb-6">
                <Text className="text-lg font-bold text-gray-900 mb-4">
                    Chi Tiết Từng Khóa Học
                </Text>

                {stats.courseProgress.map((course: any, index: number) => (
                    <View key={index} className="mb-6">
                        <View className="flex-row items-center justify-between mb-2">
                            <Text className="font-semibold text-gray-900 flex-1">
                                {course.courseName}
                            </Text>
                            <Text className="text-blue-600 font-bold">
                                {Math.round(course.progress)}%
                            </Text>
                        </View>

                        <View className="bg-gray-200 rounded-full h-3 overflow-hidden">
                            <Animated.View
                                style={{
                                    width: progressAnims[index].interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0%', '100%'],
                                    }),
                                    height: 12,
                                }}
                            >
                                <LinearGradient
                                    colors={['#3B82F6', '#8B5CF6']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    className="h-3 rounded-full"
                                    style={{ flex: 1 }}
                                />
                            </Animated.View>
                        </View>

                        {/* Progress Status */}
                        <View className="flex-row items-center mt-2">
                            {course.progress === 100 ? (
                                <>
                                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                                    <Text className="text-green-600 text-sm ml-1">
                                        Hoàn thành
                                    </Text>
                                </>
                            ) : course.progress >= 50 ? (
                                <>
                                    <Ionicons name="trending-up" size={16} color="#F59E0B" />
                                    <Text className="text-yellow-600 text-sm ml-1">
                                        Đang học tốt
                                    </Text>
                                </>
                            ) : (
                                <>
                                    <Ionicons name="play-circle" size={16} color="#3B82F6" />
                                    <Text className="text-blue-600 text-sm ml-1">
                                        Đang học
                                    </Text>
                                </>
                            )}
                        </View>
                    </View>
                ))}
            </View>

            {/* Learning Streak */}
            <LinearGradient
                colors={['#FB923C', '#EC4899']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="rounded-2xl p-6"
                style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 }}
            >
                <View className="flex-row items-center justify-between">
                    <View>
                        <Text className="text-white text-lg mb-2">Chuỗi Học Tập</Text>
                        <View className="flex-row items-baseline">
                            <Text className="text-white text-4xl font-bold">
                                {stats.totalTests}
                            </Text>
                            <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }} className="text-lg ml-2">ngày</Text>
                        </View>
                    </View>
                    <View className="rounded-full p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                        <Ionicons name="flame" size={48} color="#FFF" />
                    </View>
                </View>
                <Text style={{ color: 'rgba(255, 255, 255, 0.9)' }} className="mt-4">
                    Hãy tiếp tục học mỗi ngày để duy trì chuỗi!
                </Text>
            </LinearGradient>
        </View>
    );
}
