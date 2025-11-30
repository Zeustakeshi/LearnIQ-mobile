import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';

interface ChatbotButtonProps {
    onPress?: () => void;
}

const ChatbotButton: React.FC<ChatbotButtonProps> = ({ onPress }) => {
    return (
        <View className="absolute bottom-6 right-6 z-50">
            <Pressable
                onPress={onPress}
                className="bg-blue-600 rounded-full w-14 h-14 items-center justify-center shadow-lg active:scale-95"
                style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4.65,
                    elevation: 8,
                }}
            >
                <Ionicons name="chatbubble-ellipses" size={28} color="white" />
            </Pressable>
        </View>
    );
};

export default ChatbotButton;
