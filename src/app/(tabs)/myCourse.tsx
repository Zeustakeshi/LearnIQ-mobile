import SceenHeaderBack from '@/components/ui/SreenHeaderBack'
import AppWrapper from '@/components/wrapper/AppWrapper'
import CourseCard from '@/module/home/myCourse/CourseCard'
import Banner from '@/module/myCourse/Banner'
import { getUserCourses, UserCourse } from '@/utils/getUserCourses'
import { useUser } from '@clerk/clerk-expo'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback, useState } from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'

const MyCourse = () => {
    const { user } = useUser()
    const [courses, setCourses] = useState<UserCourse[]>([])
    const [loading, setLoading] = useState(true)

    const fetchCourses = useCallback(async () => {
        if (!user?.id) {
            setLoading(false)
            return
        }

        try {
            const userCourses = await getUserCourses(user.id)
            setCourses(userCourses)
        } catch (error) {
            console.error('Error fetching courses:', error)
        } finally {
            setLoading(false)
        }
    }, [user?.id])

    // Refresh khi tab được focus
    useFocusEffect(
        useCallback(() => {
            fetchCourses()
        }, [fetchCourses])
    )

    const handleCourseJoined = () => {
        // Refresh danh sách khóa học sau khi tham gia thành công
        setLoading(true)
        fetchCourses()
    }

    return (
        <AppWrapper className='flex-1 pt-12'>
            <SceenHeaderBack>Khóa học của tôi</SceenHeaderBack>
            <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
                <Banner onCourseJoined={handleCourseJoined} />

                {loading ? (
                    <View className='flex-1 items-center justify-center py-20'>
                        <ActivityIndicator size="large" color="#3B82F6" />
                        <Text className='mt-4 text-gray-500'>Đang tải khóa học...</Text>
                    </View>
                ) : courses.length === 0 ? (
                    <View className='flex-1 items-center justify-center py-20 px-6'>
                        <Ionicons name="book-outline" size={80} color="#D1D5DB" />
                        <Text className='text-xl font-bold text-gray-700 mt-6 text-center'>
                            Bạn chưa tham gia khóa học nào
                        </Text>
                        <Text className='text-base text-gray-500 mt-2 text-center'>
                            Khám phá và tham gia các khóa học để bắt đầu học tập
                        </Text>
                    </View>
                ) : (
                    courses.map((course) => (
                        <View key={course.id} className='mb-4'>
                            <CourseCard
                                className='w-full h-[260]'
                                courseId={course.id}
                                title={course.name}
                                progress={course.progress}
                                totalUnits={course.totalUnits}
                                thumbnail={course.thumbnail}
                            />
                        </View>
                    ))
                )}
            </ScrollView>
        </AppWrapper>
    )
}

export default MyCourse