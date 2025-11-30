import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

export type TabType = 'info' | 'comments' | 'summary';

interface LessonTabsProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
    commentCount?: number;
}

const LessonTabs: React.FC<LessonTabsProps> = ({ activeTab, onTabChange, commentCount = 0 }) => {
    const tabs: { id: TabType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
        { id: 'info', label: 'Thông tin', icon: 'info' },
        { id: 'comments', label: 'Bình luận', icon: 'message-circle' },
        { id: 'summary', label: 'AI Tóm tắt', icon: 'zap' },
    ];

    return (
        <View className="px-4 mt-6 border-b border-gray-100">
            <View className="flex-row">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <Pressable
                            key={tab.id}
                            onPress={() => onTabChange(tab.id)}
                            className={`flex-1 items-center justify-center pb-3 border-b-2 ${
                                isActive ? 'border-blue-600' : 'border-transparent'
                            }`}
                        >
                            <View className="flex-row items-center gap-2">
                                <Feather
                                    name={tab.icon}
                                    size={16}
                                    color={isActive ? (tab.id === 'summary' ? '#9333EA' : '#3B82F6') : '#6B7280'}
                                />
                                <Text
                                    className={`font-semibold text-sm ${
                                        isActive
                                            ? tab.id === 'summary'
                                                ? 'text-purple-600'
                                                : 'text-blue-600'
                                            : 'text-gray-500'
                                    }`}
                                >
                                    {tab.label}
                                </Text>
                                {tab.id === 'comments' && commentCount > 0 && (
                                    <View className={`rounded-full px-1.5 py-0.5 min-w-[18px] items-center ${
                                        isActive ? 'bg-blue-100' : 'bg-gray-100'
                                    }`}>
                                        <Text className={`text-xs font-bold ${
                                            isActive ? 'text-blue-600' : 'text-gray-500'
                                        }`}>
                                            {commentCount}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
};

export default LessonTabs;
