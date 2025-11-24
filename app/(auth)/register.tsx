import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';

export default function Register() {
    const router = useRouter();

    const handleRegister = () => {
        // Logic đăng ký
        router.replace('/(tabs)');
    };

    return (
        <View className="flex-1 bg-white px-6 pt-20">
            <Text className="mb-8 text-3xl font-bold text-slate-900">
                Đăng ký
            </Text>

            {/* Thêm form đăng ký ở đây */}
            <View className="mb-4">
                <Text className="mb-2 text-slate-700">Tên</Text>
                <View className="rounded-lg border border-slate-300 px-4 py-3">
                    <Text className="text-slate-400">Nhập tên của bạn</Text>
                </View>
            </View>

            <View className="mb-4">
                <Text className="mb-2 text-slate-700">Email</Text>
                <View className="rounded-lg border border-slate-300 px-4 py-3">
                    <Text className="text-slate-400">email@example.com</Text>
                </View>
            </View>

            <View className="mb-6">
                <Text className="mb-2 text-slate-700">Mật khẩu</Text>
                <View className="rounded-lg border border-slate-300 px-4 py-3">
                    <Text className="text-slate-400">••••••••</Text>
                </View>
            </View>

            <Pressable
                onPress={handleRegister}
                className="mb-4 rounded-lg bg-blue-600 px-6 py-4"
            >
                <Text className="text-center text-lg font-semibold text-white">
                    Đăng ký
                </Text>
            </Pressable>

            <Pressable onPress={() => router.back()}>
                <Text className="text-center text-slate-600">Quay lại</Text>
            </Pressable>

            <StatusBar style="dark" />
        </View>
    );
}
