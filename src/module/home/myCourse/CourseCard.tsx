import { cn } from '@/lib/cn'
import { useRouter } from 'expo-router'
import React, { useMemo } from 'react'
import { Image, Pressable, Text, View } from 'react-native'

type CourseCardProps = {
    courseId?: string
    title: string
    progress: number
    totalUnits: number
    thumbnail?: string
    className?: string
}

const CourseCard = ({ courseId, title, progress, totalUnits, thumbnail, className }: CourseCardProps) => {
    const progressPercentage = useMemo(() => (progress / totalUnits) * 100, [])
    const router = useRouter();

    return (
        <Pressable onPress={() => {
            if (courseId) {
                router.push({
                    pathname: "/courses/[courseId]",
                    params: { courseId }
                })
            }
        }}>
            <View className={cn("bg-white w-[220px]  h-[220px] rounded-3xl p-4 border border-slate-200 mr-4", className)}>
                {/* Thumbnail */}
                <View
                    className="rounded-2xl w-full h-[70%] items-center justify-center mb-4"
                >
                    {thumbnail ? (
                        <Image source={{ uri: thumbnail }} className="w-full h-full rounded-2xl" />
                    ) : (
                        <Text className="text-6xl opacity-20">📚</Text>
                    )}
                </View>

                {/* Title */}
                <Text className="text font-bold text-slate-900 mb-3">
                    {title}
                </Text>

                {/* Progress */}
                <View className="flex-row items-center">
                    {/* Progress Circle */}
                    <View className="w-6 h-6 rounded-full border-4 border-slate-200 items-center justify-center mr-3">
                        <View
                            className="absolute w-full h-full rounded-full border-4 border-orange-500"
                            style={{
                                transform: [{ rotate: '-90deg' }],
                                borderTopColor: progressPercentage > 0 ? '#f97316' : 'transparent',
                                borderRightColor: progressPercentage > 25 ? '#f97316' : 'transparent',
                                borderBottomColor: progressPercentage > 50 ? '#f97316' : 'transparent',
                                borderLeftColor: progressPercentage > 75 ? '#f97316' : 'transparent',
                            }}
                        />
                    </View>

                    <Text className="text-sm text-slate-600">
                        Đã học {progress}/{totalUnits} bài
                    </Text>
                </View>
            </View>
        </Pressable>
    )
}

export default CourseCard
