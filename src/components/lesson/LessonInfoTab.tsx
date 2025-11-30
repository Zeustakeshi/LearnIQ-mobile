import { LessonDetailData } from '@/utils/getLessonDetail';
import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { Text, View } from 'react-native';

interface LessonInfoTabProps {
    lessonData: LessonDetailData;
    onOpenAIExplain: () => void;
}

const LessonInfoTab: React.FC<LessonInfoTabProps> = ({ lessonData, onOpenAIExplain }) => {
    return (
        <View className="px-4 py-6">
            {/* Lesson Title & Tags */}
            <View className="flex-row items-center gap-2 mb-3">
                <View className={`px-3 py-1 rounded-full ${lessonData.type === 'test' ? 'bg-orange-100' : 'bg-blue-100'}`}>
                    <Text className={`text-xs font-semibold ${lessonData.type === 'test' ? 'text-orange-600' : 'text-blue-600'}`}>
                        {lessonData.type === 'test' ? 'Bài kiểm tra' : 'Bài học'}
                    </Text>
                </View>
                {lessonData.progress.is_completed && (
                    <View className="px-3 py-1 rounded-full bg-green-100">
                        <Text className="text-xs font-semibold text-green-600">
                            Đã hoàn thành
                        </Text>
                    </View>
                )}
            </View>

            <Text className="text-xl font-bold text-gray-800 mb-3">
                {lessonData.name}
            </Text>

            <Text className="text-gray-600 text-base leading-6 mb-6">
                {lessonData.description}
            </Text>

            {/* Stats Cards */}
            <View className="bg-blue-50 rounded-2xl p-4 mb-4">
                <Text className="text-sm font-bold text-gray-800 mb-3">Thông tin bài học</Text>
                <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-2">
                            <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center">
                                <Feather name="help-circle" size={16} color="#3B82F6" />
                            </View>
                            <Text className="text-sm text-gray-700">Số câu hỏi</Text>
                        </View>
                        <Text className="text-base font-bold text-gray-900">
                            {lessonData.question_count} câu
                        </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-2">
                            <View className="w-8 h-8 rounded-full bg-amber-100 items-center justify-center">
                                <Feather name="award" size={16} color="#F59E0B" />
                            </View>
                            <Text className="text-sm text-gray-700">Phần thưởng</Text>
                        </View>
                        <Text className="text-base font-bold text-gray-900">
                            {lessonData.cups_reward} cốc
                        </Text>
                    </View>

                    <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center gap-2">
                            <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center">
                                <Feather name="clock" size={16} color="#9333EA" />
                            </View>
                            <Text className="text-sm text-gray-700">Thời lượng</Text>
                        </View>
                        <Text className="text-base font-bold text-gray-900">
                            {Math.floor(lessonData.duration / 60)} phút
                        </Text>
                    </View>
                </View>
            </View>

            {/* Progress Info */}
            {lessonData.progress.total_watch_time > 0 && (
                <View className="bg-green-50 rounded-2xl p-4 mb-4">
                    <Text className="text-sm font-bold text-gray-800 mb-3">Tiến độ học tập</Text>
                    <View className="gap-3">
                        <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center gap-2">
                                <View className="w-8 h-8 rounded-full bg-green-100 items-center justify-center">
                                    <Feather name="play-circle" size={16} color="#10B981" />
                                </View>
                                <Text className="text-sm text-gray-700">Đã xem</Text>
                            </View>
                            <Text className="text-base font-bold text-gray-900">
                                {Math.floor(lessonData.progress.total_watch_time / 60)} phút
                            </Text>
                        </View>

                        <View className="flex-row items-center justify-between">
                            <View className="flex-row items-center gap-2">
                                <View className="w-8 h-8 rounded-full bg-green-100 items-center justify-center">
                                    <Feather name="check-circle" size={16} color="#10B981" />
                                </View>
                                <Text className="text-sm text-gray-700">Câu hỏi đã trả lời</Text>
                            </View>
                            <Text className="text-base font-bold text-gray-900">
                                {lessonData.progress.questions_answered}/{lessonData.question_count}
                            </Text>
                        </View>
                    </View>
                </View>
            )}

        </View>
    );
};

export default LessonInfoTab;
