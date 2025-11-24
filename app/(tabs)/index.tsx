import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';

export default function Home() {
    const router = useRouter();

    const handleLogout = () => {
        // Logic đăng xuất
        router.replace('/(auth)/welcome');
    };

    return (
        <View className="flex-1 bg-white px-6 pt-20">
            <Text className="mb-4 text-3xl font-bold text-slate-900">
                Trang chủ
            </Text>
            <Text className="mb-8 text-lg text-slate-600">
                Xin chào Minh Hiếu! 👋
            </Text>

            <Pressable
                onPress={handleLogout}
                className="rounded-lg bg-red-600 px-6 py-4"
            >
                <Text className="text-center text-lg font-semibold text-white">
                    Đăng xuất
                </Text>
            </Pressable>

            <StatusBar style="dark" />
        </View>
    );
}
