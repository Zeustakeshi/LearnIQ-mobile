import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DebugStatsScreen() {
    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <View className="bg-white px-6 py-4 border-b border-gray-200">
                <View className="flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#1F2937" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900">Debug Statistics</Text>
                    <View style={{ width: 24 }} />
                </View>
            </View>

            <ScrollView className="p-6">
                <Text className="text-2xl font-bold mb-6">🔍 Debug Info</Text>

                {/* Test Card 1 */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <View className="flex-row items-center mb-3">
                        <View className="bg-blue-100 rounded-full p-3 mr-3">
                            <Ionicons name="clipboard-outline" size={24} color="#3B82F6" />
                        </View>
                        <View>
                            <Text className="text-gray-500 text-sm">Tổng Bài Kiểm Tra</Text>
                            <Text className="text-3xl font-bold text-gray-900">12</Text>
                        </View>
                    </View>
                </View>

                {/* Test Card 2 */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <View className="flex-row items-center mb-3">
                        <View className="bg-green-100 rounded-full p-3 mr-3">
                            <Ionicons name="checkmark-circle-outline" size={24} color="#10B981" />
                        </View>
                        <View>
                            <Text className="text-gray-500 text-sm">Câu Trả Lời Đúng</Text>
                            <Text className="text-3xl font-bold text-gray-900">45</Text>
                        </View>
                    </View>
                </View>

                {/* Gradient Card */}
                <View className="bg-blue-500 rounded-2xl p-6 mb-4 shadow-lg">
                    <View className="flex-row items-center justify-between">
                        <View>
                            <Text className="text-white text-lg mb-2">Điểm Trung Bình</Text>
                            <Text className="text-white text-5xl font-bold">75%</Text>
                        </View>
                        <View className="bg-white/20 rounded-full p-4">
                            <Ionicons name="trophy" size={48} color="#FFF" />
                        </View>
                    </View>
                    <View className="mt-4 bg-white/20 rounded-full h-2">
                        <View className="bg-white rounded-full h-2" style={{ width: '75%' }} />
                    </View>
                </View>

                {/* Progress Bars */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-4">Tiến Độ Khóa Học</Text>

                    <View className="mb-4">
                        <View className="flex-row items-center justify-between mb-2">
                            <Text className="font-semibold text-gray-900">JavaScript Cơ Bản</Text>
                            <Text className="text-blue-600 font-bold">65%</Text>
                        </View>
                        <View className="bg-gray-200 rounded-full h-3">
                            <View className="bg-blue-500 h-3 rounded-full" style={{ width: '65%' }} />
                        </View>
                    </View>

                    <View className="mb-4">
                        <View className="flex-row items-center justify-between mb-2">
                            <Text className="font-semibold text-gray-900">React Native</Text>
                            <Text className="text-blue-600 font-bold">45%</Text>
                        </View>
                        <View className="bg-gray-200 rounded-full h-3">
                            <View className="bg-blue-500 h-3 rounded-full" style={{ width: '45%' }} />
                        </View>
                    </View>

                    <View className="mb-4">
                        <View className="flex-row items-center justify-between mb-2">
                            <Text className="font-semibold text-gray-900">Python Nâng Cao</Text>
                            <Text className="text-blue-600 font-bold">80%</Text>
                        </View>
                        <View className="bg-gray-200 rounded-full h-3">
                            <View className="bg-blue-500 h-3 rounded-full" style={{ width: '80%' }} />
                        </View>
                    </View>
                </View>

                {/* Subject Cards */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-4">Điểm Theo Môn</Text>

                    <View className="flex-row justify-between mb-3">
                        <View className="flex-1 bg-red-50 rounded-xl p-4 mr-2">
                            <Text className="text-red-600 text-sm mb-1">JavaScript</Text>
                            <Text className="text-2xl font-bold text-red-600">85%</Text>
                        </View>
                        <View className="flex-1 bg-teal-50 rounded-xl p-4 ml-2">
                            <Text className="text-teal-600 text-sm mb-1">React</Text>
                            <Text className="text-2xl font-bold text-teal-600">72%</Text>
                        </View>
                    </View>

                    <View className="flex-row justify-between">
                        <View className="flex-1 bg-blue-50 rounded-xl p-4 mr-2">
                            <Text className="text-blue-600 text-sm mb-1">Python</Text>
                            <Text className="text-2xl font-bold text-blue-600">90%</Text>
                        </View>
                        <View className="flex-1 bg-orange-50 rounded-xl p-4 ml-2">
                            <Text className="text-orange-600 text-sm mb-1">Node.js</Text>
                            <Text className="text-2xl font-bold text-orange-600">68%</Text>
                        </View>
                    </View>
                </View>

                {/* Info Box */}
                <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                    <View className="flex-row items-start">
                        <Ionicons name="information-circle" size={24} color="#3B82F6" />
                        <View className="flex-1 ml-3">
                            <Text className="text-blue-900 font-semibold mb-1">
                                Nếu bạn thấy trang này
                            </Text>
                            <Text className="text-blue-700 text-sm">
                                Có nghĩa là UI components đang hoạt động tốt. Vấn đề có thể nằm ở charts library.
                            </Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={() => router.push('/debug-streak')}
                    className="bg-rose-500 rounded-xl p-4 mb-4"
                >
                    <Text className="text-white text-center font-bold text-lg">
                        🔥 Debug Streak Mode →
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => router.push('/test-stats')}
                    className="bg-blue-500 rounded-xl p-4 mb-4"
                >
                    <Text className="text-white text-center font-bold text-lg">
                        Test Charts →
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => router.push('/statistics')}
                    className="bg-purple-500 rounded-xl p-4 mb-6"
                >
                    <Text className="text-white text-center font-bold text-lg">
                        Xem Thống Kê Đầy Đủ →
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}
