import { useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

export function SignOutButton() {
    const { signOut } = useAuth();
    const router = useRouter();

    const handleSignOut = async () => {
        try {
            await signOut();
            router.replace('/(auth)/login');
        } catch (err) {
            console.error('Sign out error:', err);
        }
    };

    return (
        <Pressable onPress={handleSignOut} className="rounded-lg bg-red-600 px-6 py-4">
            <Text className="text-center text-lg font-semibold text-white">Đăng xuất</Text>
        </Pressable>
    );
}
