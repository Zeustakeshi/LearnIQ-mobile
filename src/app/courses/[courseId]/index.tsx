import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import CourseInfoDrawer from '@/module/course/CourseInfoDrawer';
import LearningProgress from '@/module/course/LearningProgress';
import LessonList, { Lesson } from '@/module/course/LessonList';
import { countCompletedLessons, getCourseDetail } from '@/utils/getCourseDetail';
import { useUser } from '@clerk/clerk-expo';
import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

const CourseDetail = () => {
    const { courseId } = useLocalSearchParams<{ courseId: string }>();
    const { user } = useUser();
    const [isDrawerVisible, setIsDrawerVisible] = useState(false);
    const [loading, setLoading] = useState(true);
    const [courseData, setCourseData] = useState<any>(null);

    useEffect(() => {
        const fetchCourseDetail = async () => {
            if (!courseId || !user?.id) {
                setLoading(false);
                return;
            }

            try {
                const data = await getCourseDetail(courseId, user.id);
                setCourseData(data);
            } catch (error) {
                console.error('Error fetching course detail:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourseDetail();
    }, [courseId, user?.id]);

    if (loading) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Chi tiết khóa học</SceenHeaderBack>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="mt-4 text-gray-500">Đang tải khóa học...</Text>
                </View>
            </AppWrapper>
        );
    }

    if (!courseData) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Chi tiết khóa học</SceenHeaderBack>
                <View className="flex-1 items-center justify-center px-6">
                    <Text className="text-xl font-bold text-gray-700 text-center">
                        Không tìm thấy khóa học
                    </Text>
                    <Text className="text-base text-gray-500 mt-2 text-center">
                        Khóa học không tồn tại hoặc bạn chưa tham gia
                    </Text>
                </View>
            </AppWrapper>
        );
    }

    // Transform data to match LessonList component format
    const lessons: Lesson[] = courseData.lessons.map((lesson: any) => {
        // Calculate cups earned (0-3 based on reward_earned vs cups_reward)
        const maxCups = 3;
        const cupsEarned = lesson.is_completed
            ? Math.min(Math.ceil((lesson.reward_earned / lesson.cups_reward) * maxCups), maxCups)
            : 0;

        return {
            id: lesson.id,
            number: lesson.lesson_index,
            type: lesson.type,
            title: lesson.name,
            subtitle: `${lesson.question_count} câu hỏi`,
            cupsEarned: cupsEarned,
            isActive: lesson.is_active,
            isCompleted: lesson.is_completed,
        };
    });

    const completedCount = countCompletedLessons(courseData.lessons);

    const courseInfo = {
        name: courseData.course.name,
        lessonCount: courseData.course.total_lessons,
        teacher: courseData.teacher?.name || 'Chưa có thông tin',
        memberCount: courseData.memberCount,
    };

    return (
        <AppWrapper className="pt-12">
            <SceenHeaderBack
                rightItem={
                    <Pressable onPress={() => setIsDrawerVisible(true)}>
                        <Feather name="info" size={22} color="#000000" />
                    </Pressable>
                }
            >Chi tiết khóa học</SceenHeaderBack>
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1 ">
                <LearningProgress
                    cupsEarned={courseData.progress.member_cups}
                    totalCups={courseData.progress.total_cups}
                    lessonsCompleted={completedCount}
                    totalLessons={courseData.progress.total_units}
                />

                <LessonList
                    courseId={courseId}
                    lessons={lessons}
                    completedLessons={completedCount}
                    totalLessons={courseData.progress.total_units}
                />
            </ScrollView>

            <CourseInfoDrawer
                visible={isDrawerVisible}
                onClose={() => setIsDrawerVisible(false)}
                courseInfo={courseInfo}
            />
        </AppWrapper>
    );
};

export default CourseDetail;