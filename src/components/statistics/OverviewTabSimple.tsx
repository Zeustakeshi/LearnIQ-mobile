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

export default function OverviewTabSimple({ stats, chartConfig, formatTime }: OverviewTabProps) {
    const scaleAnims = useRef([
        new Animated.Value(0),
        new Animated.Value(0),
        new Animated.Value(0),
        new Animated.Value(0),
    ]).current;

    const hasRealData = stats.totalTests > 0;

    useEffect(() => {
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
        <View style={{ padding: 24 }}>
            {/* Demo Data Notice */}
            {!hasRealData && (
                <View style={{
                    backgroundColor: '#EFF6FF',
                    borderWidth: 1,
                    borderColor: '#BFDBFE',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 24,
                    flexDirection: 'row',
                    alignItems: 'flex-start'
                }}>
                    <Ionicons name="information-circle" size={24} color="#3B82F6" />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={{ color: '#1E3A8A', fontWeight: '600', marginBottom: 4 }}>
                            Dữ liệu mẫu
                        </Text>
                        <Text style={{ color: '#1E40AF', fontSize: 14 }}>
                            Đây là dữ liệu mẫu. Hãy hoàn thành bài kiểm tra để xem thống kê thực tế của bạn!
                        </Text>
                    </View>
                </View>
            )}

            {/* Stat Cards */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 }}>
                {statCards.map((card, index) => (
                    <Animated.View
                        key={card.label}
                        style={{
                            transform: [{ scale: scaleAnims[index] }],
                            width: '48%',
                            marginBottom: 16,
                        }}
                    >
                        <View style={{
                            backgroundColor: 'white',
                            borderRadius: 16,
                            padding: 16,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.05,
                            shadowRadius: 4,
                            elevation: 2,
                        }}>
                            <View style={{
                                width: 48,
                                height: 48,
                                borderRadius: 24,
                                backgroundColor: card.bgColor,
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: 12,
                            }}>
                                <Ionicons name={card.icon as any} size={24} color={card.color} />
                            </View>
                            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 }}>
                                {card.value}
                            </Text>
                            <Text style={{ fontSize: 12, color: '#6B7280' }}>{card.label}</Text>
                        </View>
                    </Animated.View>
                ))}
            </View>

            {/* Average Score Card */}
            <LinearGradient
                colors={['#3B82F6', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                    borderRadius: 16,
                    padding: 24,
                    marginBottom: 24,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 4,
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View>
                        <Text style={{ color: 'white', fontSize: 18, marginBottom: 8 }}>Điểm Trung Bình</Text>
                        <Text style={{ color: 'white', fontSize: 48, fontWeight: 'bold' }}>
                            {stats.averageScore}%
                        </Text>
                    </View>
                    <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 50, padding: 16 }}>
                        <Ionicons name="trophy" size={48} color="#FFF" />
                    </View>
                </View>
                <View style={{ marginTop: 16, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 50, height: 8 }}>
                    <View style={{
                        backgroundColor: 'white',
                        borderRadius: 50,
                        height: 8,
                        width: `${stats.averageScore}%`
                    }} />
                </View>
            </LinearGradient>

            {/* Weekly Progress Chart */}
            {stats.weeklyProgress && stats.weeklyProgress.length > 0 && (
                <View style={{
                    backgroundColor: 'white',
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 24,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.05,
                    shadowRadius: 4,
                    elevation: 2,
                }}>
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 }}>
                        Tiến Độ 7 Ngày Qua
                    </Text>
                    <LineChart
                        data={{
                            labels: stats.weeklyProgress.map((d: any) => d.day),
                            datasets: [{
                                data: stats.weeklyProgress.map((d: any) => d.score || 0),
                            }],
                        }}
                        width={screenWidth - 80}
                        height={220}
                        chartConfig={{
                            ...chartConfig,
                            decimalPlaces: 0,
                        }}
                        bezier
                        style={{ borderRadius: 16 }}
                        withDots={true}
                        withInnerLines={true}
                        withOuterLines={true}
                        withVerticalLabels={true}
                        withHorizontalLabels={true}
                    />
                </View>
            )}

            {/* Performance Insights */}
            <View style={{
                backgroundColor: 'white',
                borderRadius: 16,
                padding: 24,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
            }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 }}>
                    Đánh Giá Hiệu Suất
                </Text>

                {stats.averageScore >= 80 && (
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
                        <View style={{ backgroundColor: '#D1FAE5', borderRadius: 50, padding: 8, marginRight: 12 }}>
                            <Ionicons name="trending-up" size={20} color="#10B981" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: '600', color: '#1F2937' }}>Xuất Sắc!</Text>
                            <Text style={{ color: '#6B7280', fontSize: 14 }}>
                                Bạn đang học rất tốt. Hãy tiếp tục phát huy!
                            </Text>
                        </View>
                    </View>
                )}

                {stats.averageScore >= 60 && stats.averageScore < 80 && (
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
                        <View style={{ backgroundColor: '#FEF3C7', borderRadius: 50, padding: 8, marginRight: 12 }}>
                            <Ionicons name="analytics" size={20} color="#F59E0B" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: '600', color: '#1F2937' }}>Khá Tốt!</Text>
                            <Text style={{ color: '#6B7280', fontSize: 14 }}>
                                Bạn đang tiến bộ. Hãy cố gắng thêm một chút nữa!
                            </Text>
                        </View>
                    </View>
                )}

                {stats.averageScore < 60 && (
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
                        <View style={{ backgroundColor: '#FEE2E2', borderRadius: 50, padding: 8, marginRight: 12 }}>
                            <Ionicons name="alert-circle" size={20} color="#EF4444" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: '600', color: '#1F2937' }}>Cần Cải Thiện</Text>
                            <Text style={{ color: '#6B7280', fontSize: 14 }}>
                                Đừng nản lòng! Hãy ôn tập thêm và thử lại.
                            </Text>
                        </View>
                    </View>
                )}

                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                    <View style={{ backgroundColor: '#DBEAFE', borderRadius: 50, padding: 8, marginRight: 12 }}>
                        <Ionicons name="bulb" size={20} color="#3B82F6" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: '600', color: '#1F2937' }}>Gợi Ý</Text>
                        <Text style={{ color: '#6B7280', fontSize: 14 }}>
                            Làm bài kiểm tra thường xuyên giúp bạn ghi nhớ kiến thức tốt hơn.
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}
