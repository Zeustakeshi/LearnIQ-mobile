import { useStreak } from '@/hooks/useStreak';
import { FontAwesome5 } from '@expo/vector-icons';
import Fontisto from '@expo/vector-icons/Fontisto';
import React from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';

interface StreakModalProps {
    visible: boolean;
    onClose: () => void;
}

const StreakModal: React.FC<StreakModalProps> = ({ visible, onClose }) => {
    const { streakData, loading, getWeekData } = useStreak();
    const weekData = getWeekData();

    const currentStreak = streakData?.currentStreak || 0;
    const longestStreak = streakData?.longestStreak || 0;
    const daysOfWeek = weekData.dayLabels;
    const completedDays = weekData.completed;
    const currentDayIndex = weekData.currentDayIndex;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable
                className="flex-1 bg-black/60 justify-center items-center px-6"
                onPress={onClose}
            >
                <Pressable
                    className="bg-white rounded-3xl px-6 pt-6 pb-8 w-full max-w-md"
                    onPress={(e) => e.stopPropagation()}
                >
                    {loading ? (
                        <View className="py-10 items-center justify-center">
                            <ActivityIndicator size="large" color="#2563eb" />
                            <Text className="text-gray-500 mt-4">Đang tải...</Text>
                        </View>
                    ) : (
                        <>
                            {/* Header */}
                            <View className="flex-row justify-between items-center mb-6">
                                <Text className="text-slate-800 text-xl font-bold">Streak Status</Text>
                                <Pressable
                                    onPress={onClose}
                                    className="w-8 h-8 items-center justify-center"
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Fontisto name="close-a" size={14} color="#94a3b8" />
                                </Pressable>
                            </View>

                            {/* Statistics */}
                            <View className="flex-row justify-between mb-6 px-2">
                                {/* Current Streak */}
                                <View>
                                    <Text className="text-slate-800 text-4xl font-bold mb-1">{currentStreak}</Text>
                                    <Text className="text-gray-400 text-sm">Current streak</Text>
                                </View>

                                {/* Longest Streak */}
                                <View className="items-end">
                                    <View className="flex-row items-center gap-2 mb-1">
                                        <Text className="text-slate-800 text-4xl font-bold">{longestStreak}</Text>
                                        <Text className="text-2xl">🏆</Text>
                                    </View>
                                    <Text className="text-gray-400 text-sm">Longest streak</Text>
                                </View>
                            </View>

                            {/* Week Calendar */}
                            <View className="mb-6">
                                <View className="flex-row flex-wrap justify-center gap-2">
                                    {daysOfWeek.map((day, index) => (
                                        <View key={index} className="items-center">
                                            {/* Indicator for current day */}
                                            {index === currentDayIndex && (
                                                <View className="absolute -top-5 left-1/2 -ml-2">
                                                    <FontAwesome5 name="caret-down" size={18} color="#e11d48" />
                                                </View>
                                            )}

                                            {/* Circle */}
                                            <View
                                                className={`w-11 h-11 rounded-full items-center justify-center mb-1.5 ${completedDays[index]
                                                    ? 'bg-rose-600 shadow-lg shadow-primary-500/50'
                                                    : index > currentDayIndex
                                                        ? ' border-2 border-primary-600'
                                                        : ' border-2 border-primary-600'
                                                    }`}
                                            >
                                                {completedDays[index] && (
                                                    <FontAwesome5 name="fire" size={20} color="white" />
                                                )}
                                            </View>

                                            {/* Day Label */}
                                            <Text className={`text-xs font-bold ${index === currentDayIndex ? 'text-rose-600' : 'text-gray-400'
                                                }`}>
                                                {day}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </View>

                            {/* Info Text */}
                            <View className="rounded-2xl p-4 mb-5">
                                <Text className="text-slate-600 text-sm text-center leading-5">
                                    Hoàn thành ít nhất 1 bài học mỗi ngày để duy trì streak của bạn! 🔥
                                </Text>
                            </View>

                            {/* Close Button */}
                            <Pressable
                                className="bg-primary-600 rounded-2xl py-4 active:bg-primary-600"
                                onPress={onClose}
                            >
                                <Text className="text-white text-center font-bold text-base">
                                    Tiếp tục học
                                </Text>
                            </Pressable>
                        </>
                    )}
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default StreakModal;
