import AppWrapper from '@/components/wrapper/AppWrapper';
import { useStreak } from '@/hooks/useStreak';
import { db } from '@/lib/firebaseConfig';
import { updateStreak } from '@/utils/streakManager';
import { useUser } from '@clerk/clerk-expo';
import { FontAwesome5 } from '@expo/vector-icons';
import { doc, updateDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';

export default function DebugStreakScreen() {
    const { user } = useUser();
    const { streakData, loading, reload, getWeekData } = useStreak();
    const [updating, setUpdating] = useState(false);
    const weekData = getWeekData();

    const handleUpdateStreak = async () => {
        if (!user?.id) {
            Alert.alert('Error', 'User not found');
            return;
        }

        try {
            setUpdating(true);
            const result = await updateStreak(user.id);
            Alert.alert(
                'Success',
                `Streak updated!\nCurrent: ${result.currentStreak}\nLongest: ${result.longestStreak}`
            );
            await reload();
        } catch (error) {
            Alert.alert('Error', 'Failed to update streak');
            console.error(error);
        } finally {
            setUpdating(false);
        }
    };

    const handleResetStreak = async () => {
        if (!user?.id) return;

        Alert.alert(
            'Reset Streak',
            'Bạn có chắc muốn reset streak về 0?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setUpdating(true);
                            const studentRef = doc(db, 'students', user.id);
                            await updateDoc(studentRef, {
                                streak: {
                                    currentStreak: 0,
                                    longestStreak: streakData?.longestStreak || 0,
                                    lastActivityDate: '',
                                    streakHistory: {},
                                },
                            });
                            Alert.alert('Success', 'Streak đã được reset');
                            await reload();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to reset streak');
                            console.error(error);
                        } finally {
                            setUpdating(false);
                        }
                    },
                },
            ]
        );
    };

    const handleSetCustomStreak = async (days: number) => {
        if (!user?.id) return;

        try {
            setUpdating(true);
            const studentRef = doc(db, 'students', user.id);
            const today = new Date().toISOString().split('T')[0];

            // Tạo history cho số ngày streak
            const history: { [key: string]: boolean } = {};
            for (let i = 0; i < days; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                history[dateStr] = true;
            }

            await updateDoc(studentRef, {
                streak: {
                    currentStreak: days,
                    longestStreak: Math.max(days, streakData?.longestStreak || 0),
                    lastActivityDate: today,
                    streakHistory: history,
                },
            });

            Alert.alert('Success', `Streak đã được set thành ${days} ngày`);
            await reload();
        } catch (error) {
            Alert.alert('Error', 'Failed to set streak');
            console.error(error);
        } finally {
            setUpdating(false);
        }
    };

    const handleSimulateMissedDay = async () => {
        if (!user?.id) return;

        try {
            setUpdating(true);
            const studentRef = doc(db, 'students', user.id);
            const twoDaysAgo = new Date();
            twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
            const dateStr = twoDaysAgo.toISOString().split('T')[0];

            const currentStreak = streakData || {
                currentStreak: 0,
                longestStreak: 0,
                lastActivityDate: '',
                streakHistory: {},
            };

            await updateDoc(studentRef, {
                streak: {
                    ...currentStreak,
                    lastActivityDate: dateStr,
                },
            });

            Alert.alert('Success', 'Đã simulate bỏ lỡ 1 ngày. Nhấn "Update Streak" để xem kết quả.');
            await reload();
        } catch (error) {
            Alert.alert('Error', 'Failed to simulate');
            console.error(error);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <AppWrapper className="pt-12">
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text className="text-gray-500 mt-4">Loading...</Text>
                </View>
            </AppWrapper>
        );
    }

    return (
        <AppWrapper className="pt-12">
            <ScrollView className="flex-1 px-4">
                <Text className="text-2xl font-bold text-slate-800 mb-6 mt-4">
                    🔥 Debug Streak Mode
                </Text>

                {/* Current Stats */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-slate-800 mb-4">Current Stats</Text>
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-gray-600">Current Streak:</Text>
                        <Text className="text-xl font-bold text-rose-600">
                            {streakData?.currentStreak || 0} 🔥
                        </Text>
                    </View>
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-gray-600">Longest Streak:</Text>
                        <Text className="text-xl font-bold text-amber-600">
                            {streakData?.longestStreak || 0} 🏆
                        </Text>
                    </View>
                    <View className="flex-row justify-between">
                        <Text className="text-gray-600">Last Activity:</Text>
                        <Text className="text-sm font-semibold text-slate-700">
                            {streakData?.lastActivityDate || 'Never'}
                        </Text>
                    </View>
                </View>

                {/* Week Calendar */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-slate-800 mb-4">Week View</Text>
                    <View className="flex-row justify-between">
                        {weekData.dayLabels.map((day, index) => (
                            <View key={index} className="items-center">
                                {index === weekData.currentDayIndex && (
                                    <View className="absolute -top-5">
                                        <FontAwesome5 name="caret-down" size={16} color="#e11d48" />
                                    </View>
                                )}
                                <View
                                    className={`w-10 h-10 rounded-full items-center justify-center mb-1 ${weekData.completed[index]
                                        ? 'bg-rose-600'
                                        : index > weekData.currentDayIndex
                                            ? 'border-2 border-gray-300'
                                            : 'border-2 border-gray-400'
                                        }`}
                                >
                                    {weekData.completed[index] && (
                                        <FontAwesome5 name="fire" size={16} color="white" />
                                    )}
                                </View>
                                <Text className="text-xs text-gray-500">{day}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Actions */}
                <View className="bg-white rounded-2xl p-6 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-slate-800 mb-4">Actions</Text>

                    <Pressable
                        className="bg-green-500 rounded-xl py-4 mb-3 active:bg-green-600"
                        onPress={handleUpdateStreak}
                        disabled={updating}
                    >
                        <Text className="text-white text-center font-bold">
                            {updating ? 'Updating...' : '✅ Update Streak (Hôm nay)'}
                        </Text>
                    </Pressable>

                    <Pressable
                        className="bg-blue-500 rounded-xl py-4 mb-3 active:bg-blue-600"
                        onPress={reload}
                        disabled={updating}
                    >
                        <Text className="text-white text-center font-bold">
                            🔄 Reload Data
                        </Text>
                    </Pressable>

                    <Pressable
                        className="bg-orange-500 rounded-xl py-4 mb-3 active:bg-orange-600"
                        onPress={handleSimulateMissedDay}
                        disabled={updating}
                    >
                        <Text className="text-white text-center font-bold">
                            ⏭️ Simulate Missed Day
                        </Text>
                    </Pressable>

                    <Pressable
                        className="bg-red-500 rounded-xl py-4 active:bg-red-600"
                        onPress={handleResetStreak}
                        disabled={updating}
                    >
                        <Text className="text-white text-center font-bold">
                            🗑️ Reset Streak
                        </Text>
                    </Pressable>
                </View>

                {/* Quick Set */}
                <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
                    <Text className="text-lg font-bold text-slate-800 mb-4">Quick Set Streak</Text>
                    <View className="flex-row flex-wrap gap-2">
                        {[1, 3, 7, 14, 30, 100].map((days) => (
                            <Pressable
                                key={days}
                                className="bg-purple-500 rounded-lg px-4 py-3 active:bg-purple-600"
                                onPress={() => handleSetCustomStreak(days)}
                                disabled={updating}
                            >
                                <Text className="text-white font-bold">{days} days</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                {/* Instructions */}
                <View className="bg-blue-50 rounded-2xl p-6 mb-6">
                    <Text className="text-lg font-bold text-blue-800 mb-3">
                        📖 Hướng dẫn test
                    </Text>
                    <Text className="text-sm text-blue-700 mb-2">
                        1. <Text className="font-bold">Update Streak</Text>: Tăng streak hôm nay (chỉ 1 lần/ngày)
                    </Text>
                    <Text className="text-sm text-blue-700 mb-2">
                        2. <Text className="font-bold">Simulate Missed Day</Text>: Giả lập bỏ lỡ 1 ngày, sau đó nhấn Update để reset streak
                    </Text>
                    <Text className="text-sm text-blue-700 mb-2">
                        3. <Text className="font-bold">Quick Set</Text>: Set streak thành số ngày cụ thể
                    </Text>
                    <Text className="text-sm text-blue-700">
                        4. <Text className="font-bold">Reset</Text>: Xóa toàn bộ streak về 0
                    </Text>
                </View>

                {/* Raw Data */}
                <View className="bg-gray-100 rounded-2xl p-6 mb-6">
                    <Text className="text-lg font-bold text-slate-800 mb-3">
                        🔍 Raw Data
                    </Text>
                    <Text className="text-xs text-gray-700 font-mono">
                        {JSON.stringify(streakData, null, 2)}
                    </Text>
                </View>
            </ScrollView>
        </AppWrapper>
    );
}
