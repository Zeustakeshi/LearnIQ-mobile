import { cleanupFirebaseData } from '@/utils/cleanupData';
import { seedFirebaseData } from '@/utils/seedData';
import { seedFirebaseData2 } from '@/utils/seedData2';
import { seedTestQuestions } from '@/utils/seedTestQuestions';
import { testFirebaseConnection } from '@/utils/testFirebase';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';

export default function SeedButton() {
    const [loading, setLoading] = useState(false);

    const handleSeedData = async () => {
        Alert.alert(
            '🌱 Seed Data',
            'Bạn có chắc muốn tạo dữ liệu mẫu? Điều này sẽ thêm courses, lessons, và các dữ liệu liên quan vào Firebase.',
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Tạo Data',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const result = await seedFirebaseData();
                            Alert.alert(
                                '✅ Thành công!',
                                `Đã tạo:\n` +
                                `• ${result.summary.teachers} teachers\n` +
                                `• ${result.summary.students} students\n` +
                                `• ${result.summary.courses} courses\n` +
                                `• ${result.summary.lessons} lessons\n` +
                                `• ${result.summary.questions} questions\n` +
                                `• ${result.summary.answers} answers\n` +
                                `• ${result.summary.courseMembers} course members\n` +
                                `• ${result.summary.lessonProgress} lesson progress\n` +
                                `• ${result.summary.comments} comments`,
                            );
                        } catch (error) {
                            Alert.alert(
                                '❌ Lỗi',
                                `Không thể tạo data: ${error instanceof Error ? error.message : 'Unknown error'}`,
                            );
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ],
        );
    };

    const handleSeedData2 = async () => {
        Alert.alert(
            '🌱 Seed Data 2',
            'Tạo thêm 3 khóa học mới (React Native, Python, Node.js) với tổng 13 bài học?',
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Tạo Data',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const result = await seedFirebaseData2();
                            Alert.alert(
                                '✅ Thành công!',
                                `Đã tạo thêm:\n` +
                                `• ${result.summary.courses} courses\n` +
                                `• ${result.summary.lessons} lessons\n` +
                                `• ${result.summary.questions} questions\n` +
                                `• ${result.summary.answers} answers\n` +
                                `• ${result.summary.courseMembers} course members\n` +
                                `• ${result.summary.lessonProgress} lesson progress\n` +
                                `• ${result.summary.comments} comments`,
                            );
                        } catch (error) {
                            Alert.alert(
                                '❌ Lỗi',
                                `Không thể tạo data: ${error instanceof Error ? error.message : 'Unknown error'}`,
                            );
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ],
        );
    };

    const handleSeedTestQuestions = async () => {
        Alert.alert(
            '📝 Seed Test Questions',
            'Tạo câu hỏi cho tất cả bài kiểm tra (JS, React Native, Python, Node.js)?',
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Tạo Questions',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const result = await seedTestQuestions();
                            Alert.alert(
                                '✅ Thành công!',
                                `Đã tạo:\n` +
                                `• JavaScript: ${result.summary.tests.javascript} câu\n` +
                                `• React Native: ${result.summary.tests.reactNative} câu\n` +
                                `• Python: ${result.summary.tests.python} câu\n` +
                                `• Node.js: ${result.summary.tests.nodejs} câu\n\n` +
                                `Tổng: ${result.summary.totalQuestions} câu hỏi, ${result.summary.totalAnswers} đáp án`,
                            );
                        } catch (error) {
                            Alert.alert(
                                '❌ Lỗi',
                                `Không thể tạo test questions: ${error instanceof Error ? error.message : 'Unknown error'}`,
                            );
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ],
        );
    };

    const handleCleanupData = async () => {
        Alert.alert(
            '🧹 Cleanup Data',
            'Bạn có chắc muốn XÓA TẤT CẢ dữ liệu? Hành động này không thể hoàn tác!',
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Xóa Tất Cả',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        try {
                            const result = await cleanupFirebaseData();
                            const totalDeleted = Object.values(result.summary).reduce((a, b) => a + b, 0);
                            Alert.alert('✅ Đã xóa!', `Đã xóa ${totalDeleted} documents từ Firebase`);
                        } catch (error) {
                            Alert.alert(
                                '❌ Lỗi',
                                `Không thể xóa data: ${error instanceof Error ? error.message : 'Unknown error'}`,
                            );
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ],
        );
    };

    const handleTestConnection = async () => {
        setLoading(true);
        try {
            const result = await testFirebaseConnection();
            if (result.success) {
                Alert.alert(
                    '✅ Kết nối thành công!',
                    `Firebase hoạt động bình thường\n\nDoc ID: ${result.docId}\nTotal docs: ${result.docsCount}`,
                );
            } else {
                Alert.alert('❌ Kết nối thất bại', result.message);
            }
        } catch (error) {
            Alert.alert(
                '❌ Lỗi',
                `Test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="px-4 py-3">
            <View className="flex-row gap-2 mb-2">
                <Pressable
                    onPress={handleTestConnection}
                    disabled={loading}
                    className="flex-1 flex-row items-center justify-center rounded-xl px-3 py-3 shadow-lg active:opacity-80"
                    style={{
                        backgroundColor: loading ? '#9CA3AF' : '#10B981',
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <>
                            <Text className="text-base">🔌</Text>
                            <Text className="ml-1 text-xs font-bold text-white">Test</Text>
                        </>
                    )}
                </Pressable>

                <Pressable
                    onPress={handleSeedData}
                    disabled={loading}
                    className="flex-1 flex-row items-center justify-center rounded-xl px-3 py-3 shadow-lg active:opacity-80"
                    style={{
                        backgroundColor: loading ? '#9CA3AF' : '#8B5CF6',
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <>
                            <Text className="text-base">🌱</Text>
                            <Text className="ml-1 text-xs font-bold text-white">Seed 1</Text>
                        </>
                    )}
                </Pressable>

                <Pressable
                    onPress={handleSeedData2}
                    disabled={loading}
                    className="flex-1 flex-row items-center justify-center rounded-xl px-3 py-3 shadow-lg active:opacity-80"
                    style={{
                        backgroundColor: loading ? '#9CA3AF' : '#6366F1',
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <>
                            <Text className="text-base">🌱</Text>
                            <Text className="ml-1 text-xs font-bold text-white">Seed 2</Text>
                        </>
                    )}
                </Pressable>

                <Pressable
                    onPress={handleCleanupData}
                    disabled={loading}
                    className="flex-1 flex-row items-center justify-center rounded-xl px-3 py-3 shadow-lg active:opacity-80"
                    style={{
                        backgroundColor: loading ? '#9CA3AF' : '#EF4444',
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <>
                            <Text className="text-base">🧹</Text>
                            <Text className="ml-1 text-xs font-bold text-white">Clean</Text>
                        </>
                    )}
                </Pressable>
            </View>

            <View className="flex-row gap-2">
                <Pressable
                    onPress={handleSeedTestQuestions}
                    disabled={loading}
                    className="flex-1 flex-row items-center justify-center rounded-xl px-3 py-3 shadow-lg active:opacity-80"
                    style={{
                        backgroundColor: loading ? '#9CA3AF' : '#F59E0B',
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <>
                            <Text className="text-base">📝</Text>
                            <Text className="ml-1 text-xs font-bold text-white">Test Q</Text>
                        </>
                    )}
                </Pressable>
            </View>

            <Text className="mt-2 text-center text-xs text-gray-500">
                Dev tools: Test connection, Seed data, Test questions, Cleanup
            </Text>
        </View>
    );
}
