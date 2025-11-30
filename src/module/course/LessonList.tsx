import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
export interface Lesson {
    id: string;
    number: number;
    type: 'lesson' | 'test';
    title: string;
    subtitle: string;
    cupsEarned: number;
    isActive?: boolean;
    isCompleted?: boolean;
}

interface LessonListProps {
    courseId: string,
    lessons: Lesson[];
    completedLessons: number;
    totalLessons: number;
}

const LessonList: React.FC<LessonListProps> = ({
    courseId,
    lessons,
    completedLessons,
    totalLessons,
}) => {
    const router = useRouter()
    return (
        <View className="px-4 pb-6">
            <Text className="text-xl font-bold text-gray-800 mb-4">
                Đã học {completedLessons}/{totalLessons} Units
            </Text>

            {lessons.map((lesson) => (
                <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    onPress={() => {
                        const pathname = lesson.type === 'test'
                            ? "/courses/[courseId]/test/[lessonId]"
                            : "/courses/[courseId]/lesson/[lessonId]";

                        router.push({
                            pathname: pathname as any,
                            params: {
                                courseId: courseId,
                                lessonId: lesson.id
                            }
                        })
                    }}
                />
            ))}
        </View>
    );
};

interface LessonCardProps {
    lesson: Lesson;
    onPress: () => void;
}

const LessonCard: React.FC<LessonCardProps> = ({ lesson, onPress }) => {
    const isLesson = lesson.type === 'lesson';
    const isActive = lesson.isActive;
    const isCompleted = lesson.isCompleted;
    const MAX_CUPS = 3;

    return (
        <Pressable onPress={onPress} className="mb-4">
            <View
                className={`rounded-3xl overflow-hidden border border-slate-200 ${isActive
                    ? (isLesson ? 'bg-blue-500' : 'bg-red-500')
                    : isCompleted
                        ? 'bg-green-500'
                        : 'bg-white'
                    }`}
            >
                {/* Header với tiêu đề Unit đang học hoặc đã hoàn thành */}
                {(isActive || isCompleted) && (
                    <View className="bg-white/20 py-2 px-5">
                        <Text className="text-white font-bold text-center text-base">
                            {isActive ? 'Đang học' : 'Đã hoàn thành'}
                        </Text>
                    </View>
                )}

                {/* Nội dung chính */}
                <View className="bg-white rounded-3xl m-1 p-5">
                    <View className="flex-row items-center">
                        {/* Số thứ tự và loại bài học */}
                        <View className="mr-4">
                            <View
                                className={`w-20 h-20 rounded-2xl items-center justify-center ${isCompleted
                                    ? 'bg-green-50'
                                    : isLesson
                                        ? 'bg-blue-50'
                                        : 'bg-red-50'
                                    }`}
                            >
                                <Text
                                    className={`text-3xl font-extrabold ${isCompleted
                                        ? 'text-green-600'
                                        : isLesson
                                            ? 'text-blue-600'
                                            : 'text-red-600'
                                        }`}
                                >
                                    {lesson.number.toString().padStart(2, '0')}
                                </Text>
                            </View>
                            <View
                                className={`mt-1.5 py-1 px-2 rounded-md items-center ${isCompleted
                                    ? 'bg-green-600'
                                    : isLesson
                                        ? 'bg-blue-600'
                                        : 'bg-red-600'
                                    }`}
                            >
                                <Text className="text-white text-[10px] font-bold uppercase tracking-wide">
                                    {isLesson ? 'LESSON' : 'TEST'}
                                </Text>
                            </View>
                        </View>

                        {/* Nội dung bài học */}
                        <View className="flex-1">
                            {/* Tiêu đề */}
                            <View className="flex-row items-start justify-between mb-1">
                                <Text className="text-base font-bold flex-1 text-gray-900 leading-5">
                                    {lesson.title}
                                </Text>
                            </View>

                            {/* Subtitle */}
                            <Text className="text-sm text-gray-500 mb-2">
                                {lesson.subtitle}
                            </Text>

                            {/* Icon cup - hiển thị cups đã kiếm được */}
                            <View className="flex-row mt-2 gap-1">
                                {[...Array(MAX_CUPS)].map((_, i) => (
                                    <FontAwesome5
                                        key={i}
                                        name="trophy"
                                        size={20}
                                        color={i < lesson.cupsEarned ? '#F59E0B' : '#070707'}
                                        style={{ opacity: i < lesson.cupsEarned ? 1 : 0.2 }}
                                    />
                                ))}
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        </Pressable>
    );
};

export default LessonList;
