import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export default function Profile() {
    return (
        <View className="flex-1 items-center justify-center bg-white px-6">
            <Text className="mb-4 text-3xl font-bold text-slate-900">
                Cá nhân
            </Text>
            <Text className="text-center text-lg text-slate-600">
                Thông tin cá nhân của bạn
            </Text>
            <StatusBar style="dark" />
        </View>
    );
}
