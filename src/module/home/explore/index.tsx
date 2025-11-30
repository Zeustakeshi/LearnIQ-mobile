import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'

type ExploreItem = {
    id: string
    title: string
    icon: keyof typeof MaterialCommunityIcons.glyphMap
    color: string
    isLight?: boolean,
    to: string
}

const exploreItems: ExploreItem[] = [
    {
        id: '1',
        title: 'Khóa học của tôi',
        icon: 'book-open-page-variant',
        color: '#3B82F6',
        to: "myCourse"
    },
    {
        id: '2',
        title: 'Bạn học ảo',
        icon: 'robot-outline',
        color: '#3B82F6',
        to: "ai-chat"
    },
    {
        id: '3',
        title: 'Luyện tập',
        icon: 'file-document-edit-outline',
        color: '#3B82F6',
        to: ""
    },
    {
        id: '4',
        title: 'Xem thêm',
        icon: 'plus',
        color: '#BFDBFE',
        isLight: true,
        to: ""
    },
]


type Props = {}

const Explore = ({ }: Props) => {
    const router = useRouter()
    return (
        <View className="my-6 px-4">
            <Text className="text-2xl font-bold text-gray-900 mb-4">
                Khám phá
            </Text>

            <View className="flex-row flex-wrap gap-2 justify-center items-center">
                {exploreItems.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        className="bg-white rounded-3xl p-5 border border-slate-200 mb-4 w-full justify-center flex-row items-center gap-4"
                        style={{ width: '48%' }}
                        activeOpacity={0.7}
                        onPress={() => { router.navigate(item.to) }}
                    >
                        <View
                            className=" p-3 rounded-2xl items-center justify-center mb-3"
                            style={{ backgroundColor: item.color }}
                        >
                            <MaterialCommunityIcons
                                name={item.icon}
                                size={22}
                                color={item.isLight ? '#3B82F6' : '#FFFFFF'}
                            />
                        </View>
                        <Text className="text-sm font-semibold text-slate-900 max-w-[50%]">
                            {item.title}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    )
}

export default Explore
