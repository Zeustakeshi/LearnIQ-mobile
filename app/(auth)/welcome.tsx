import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';

export default function Welcome() {
    const router = useRouter();

    return (
        <View className="flex-1 items-center justify-center bg-white px-6">
            <Text className="mb-4 text-4xl font-bold text-slate-900">
                Chào mừng!
            </Text>
            <Text className="mb-8 text-center text-lg text-slate-600">
                Khám phá ứng dụng của chúng tôi
            </Text>

            <Pressable
                onPress={() => router.push('/(auth)/login')}
                className="mb-4 w-full rounded-lg bg-blue-600 px-6 py-4"
            >
                <Text className="text-center text-lg font-semibold text-white">
                    Đăng nhập
                </Text>
            </Pressable>

            <Pressable
                onPress={() => router.push('/(auth)/register')}
                className="w-full rounded-lg border-2 border-blue-600 px-6 py-4"
            >
                <Text className="text-center text-lg font-semibold text-blue-600">
                    Đăng ký
                </Text>
            </Pressable>

            <StatusBar style="dark" />
        </View>
    );
}
