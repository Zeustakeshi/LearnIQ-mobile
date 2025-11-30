import { getUserCourses, UserCourse } from '@/utils/getUserCourses'
import { useUser } from '@clerk/clerk-expo'
import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback, useState } from 'react'
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import CourseCard from './CourseCard'

type Props = {

}

const MyCourse = ({ }: Props) => {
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

    // Refresh khi tab được focus (user quay lại trang chủ)
    useFocusEffect(
        useCallback(() => {
            fetchCourses()
        }, [fetchCourses])
    )

    // Ẩn component nếu không có khóa học
    if (!loading && courses.length === 0) {
        return null
    }

    return (
        <View className="my-6">
            <View className="flex-row justify-between items-center mb-3 px-4">
                <Text className="text-2xl font-bold text-gray-900">
                    Khóa học của tôi
                </Text>
                <TouchableOpacity>
                    <Text className="text-sm font-semibold text-blue-600">
                        Xem tất cả
                    </Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <View className="px-4 py-8">
                    <ActivityIndicator size="large" color="#3B82F6" />
                </View>
            ) : (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="px-4"
                >
                    {courses.map((course) => (
                        <CourseCard
                            key={course.id}
                            courseId={course.id}
                            title={course.name}
                            progress={course.progress}
                            totalUnits={course.totalUnits}
                            thumbnail={course.thumbnail}
                        />
                    ))}
                </ScrollView>
            )}
        </View>
    )
}

export default MyCourse
