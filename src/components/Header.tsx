import { useStreak } from '@/hooks/useStreak'
import { useUser } from '@clerk/clerk-expo'
import { FontAwesome5, Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import StreakModal from './StreakModal'

const Header = () => {
    const { user } = useUser();
    const [showStreakModal, setShowStreakModal] = useState(false);
    const { streakData } = useStreak();

    return (
        <View className=" pb-2 mb-5 bg-white">
            {/* Top Row: Logo and Icons */}
            <View className="flex-row items-center justify-between">
                {/* Logo and Brand */}
                <View className="flex-row items-center">
                    <Text className="text-3xl font-bold text-primary-600">LearnIQ</Text>
                </View>

                {/* Action Icons */}
                <View className="flex-row items-center gap-1">
                    <Pressable
                        className="w-12 h-12 rounded-full flex-row gap-2 bg-white  items-center justify-center shadow-sm"
                        onPress={() => setShowStreakModal(true)}
                    >
                        <Text className='text-rose-700 font-semibold'>{streakData?.currentStreak || 0}</Text>
                        <FontAwesome5 name="fire" size={24} color="#e11d48" />
                    </Pressable>
                    <View className='h-[20] w-[1] bg-slate-200'>
                    </View>
                    <Pressable className="w-12 h-12 rounded-full bg-white items-center justify-center shadow-sm">
                        <Ionicons name="notifications-outline" size={24} color="#374151" />
                    </Pressable>
                    <Pressable className="w-12 h-12 rounded-full bg-white items-center justify-center shadow-sm overflow-hidden">
                        <Image
                            source={{ uri: user?.imageUrl || "" }}
                            className="w-full h-full rounded-full"
                        />
                    </Pressable>

                </View>
            </View>

            {/* Streak Modal */}
            <StreakModal
                visible={showStreakModal}
                onClose={() => setShowStreakModal(false)}
            />
        </View>
    )
}

export default Header
