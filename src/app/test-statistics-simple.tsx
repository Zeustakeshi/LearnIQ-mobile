import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TestStatisticsSimple() {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            {/* Header */}
            <View style={{ backgroundColor: 'white', padding: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#1F2937" />
                    </TouchableOpacity>
                    <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1F2937' }}>Test Thống Kê</Text>
                    <View style={{ width: 24 }} />
                </View>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 24 }}>
                {/* Test Card 1 */}
                <View style={{ backgroundColor: 'white', borderRadius: 16, padding: 16, marginBottom: 16 }}>
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 }}>
                        Test Card 1
                    </Text>
                    <Text style={{ color: '#6B7280' }}>
                        Nếu bạn thấy card này, NativeWind hoạt động tốt!
                    </Text>
                </View>

                {/* Test Gradient Card */}
                <LinearGradient
                    colors={['#3B82F6', '#8B5CF6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ borderRadius: 16, padding: 24, marginBottom: 16 }}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View>
                            <Text style={{ color: 'white', fontSize: 18, marginBottom: 8 }}>Điểm Trung Bình</Text>
                            <Text style={{ color: 'white', fontSize: 48, fontWeight: 'bold' }}>75%</Text>
                        </View>
                        <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 50, padding: 16 }}>
                            <Ionicons name="trophy" size={48} color="#FFF" />
                        </View>
                    </View>
                </LinearGradient>

                {/* Test Stats Cards */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                    {[
                        { icon: 'clipboard-outline', label: 'Bài Kiểm Tra', value: '12', color: '#3B82F6', bgColor: '#EFF6FF' },
                        { icon: 'help-circle-outline', label: 'Câu Hỏi', value: '60', color: '#10B981', bgColor: '#ECFDF5' },
                        { icon: 'checkmark-circle-outline', label: 'Đúng', value: '45', color: '#F59E0B', bgColor: '#FFFBEB' },
                        { icon: 'time-outline', label: 'Thời Gian', value: '1h', color: '#8B5CF6', bgColor: '#F5F3FF' },
                    ].map((card, index) => (
                        <View
                            key={index}
                            style={{
                                width: '48%',
                                backgroundColor: 'white',
                                borderRadius: 16,
                                padding: 16,
                                marginBottom: 16,
                            }}
                        >
                            <View
                                style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 24,
                                    backgroundColor: card.bgColor,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: 12,
                                }}
                            >
                                <Ionicons name={card.icon as any} size={24} color={card.color} />
                            </View>
                            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 }}>
                                {card.value}
                            </Text>
                            <Text style={{ fontSize: 12, color: '#6B7280' }}>{card.label}</Text>
                        </View>
                    ))}
                </View>

                {/* Test Notice */}
                <View style={{ backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', borderRadius: 16, padding: 16, flexDirection: 'row' }}>
                    <Ionicons name="information-circle" size={24} color="#3B82F6" />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={{ color: '#1E3A8A', fontWeight: '600', marginBottom: 4 }}>
                            Test Thành Công!
                        </Text>
                        <Text style={{ color: '#1E40AF', fontSize: 14 }}>
                            Nếu bạn thấy tất cả các card này, tính năng thống kê đang hoạt động tốt!
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
