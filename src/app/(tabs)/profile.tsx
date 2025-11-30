import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import { getAllTestAttempts } from '@/utils/testHistory';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function Profile() {
    const { user } = useUser();
    const { signOut } = useAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [testCount, setTestCount] = useState(0);

    const router = useRouter();

    // Load test count
    useEffect(() => {
        const loadTestCount = async () => {
            if (user?.id) {
                const attempts = await getAllTestAttempts(user.id);
                setTestCount(attempts.length);
            }
        };
        loadTestCount();
    }, [user?.id]);

    const handleSignOut = async () => {
        Alert.alert(
            'Đăng xuất',
            'Bạn có chắc chắn muốn đăng xuất?',
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Đăng xuất',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setIsSigningOut(true);
                            await signOut();
                            // Redirect về màn hình đăng nhập
                            router.replace('/(auth)/login');
                        } catch (error) {
                            console.error('Error signing out:', error);
                            Alert.alert(
                                'Lỗi',
                                'Không thể đăng xuất. Vui lòng thử lại.',
                                [{ text: 'OK' }]
                            );
                            setIsSigningOut(false);
                        }
                    },
                },
            ]
        );


    };

    const menuItems = [
        { icon: 'person-outline', iconSet: 'Ionicons', label: 'Thông tin tài khoản', onPress: () => { }, badge: null },
        { icon: 'stats-chart-outline', iconSet: 'Ionicons', label: 'Thống kê học tập', onPress: () => router.push('/statistics'), badge: null },
        { icon: 'flask-outline', iconSet: 'Ionicons', label: '[TEST] Simple Stats', onPress: () => router.push('/test-statistics-simple'), badge: null },
        { icon: 'bug-outline', iconSet: 'Ionicons', label: '[DEBUG] UI Test', onPress: () => router.push('/debug-stats'), badge: null },
        { icon: 'flask-outline', iconSet: 'Ionicons', label: '[TEST] Charts Demo', onPress: () => router.push('/test-stats'), badge: null },
        { icon: 'document-text-outline', iconSet: 'Ionicons', label: 'Lịch sử làm bài', onPress: () => router.push('/test-history'), badge: testCount > 0 ? testCount : null },
        { icon: 'grid-outline', iconSet: 'Ionicons', label: 'Quản lý gia đình', onPress: () => { }, badge: null },
        { icon: 'receipt-outline', iconSet: 'MaterialIcons', label: 'Lịch sử đơn hàng', onPress: () => { }, badge: null },
        { icon: 'ticket-outline', iconSet: 'Ionicons', label: 'Mã kích hoạt', onPress: () => { }, badge: null },
        { icon: 'lock-closed-outline', iconSet: 'Ionicons', label: 'Đổi mật khẩu', onPress: () => { }, badge: null },
        { icon: 'settings-outline', iconSet: 'Ionicons', label: 'Quản lý thiết bị', onPress: () => { }, badge: null },
    ];

    return (
        <AppWrapper className='pt-12 bg-gray-50'>
            <SceenHeaderBack>Tài khoản</SceenHeaderBack>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Card */}
                <View className='mx-4 mt-6 mb-4 bg-white rounded-2xl p-6 items-center shadow-sm'>
                    {user?.imageUrl ? (
                        <Image
                            source={{ uri: user.imageUrl }}
                            className='w-32 h-32 rounded-full mb-4'
                        />
                    ) : (
                        <View className='w-32 h-32 rounded-full bg-blue-500 items-center justify-center mb-4'>
                            <Ionicons name="person" size={64} color="white" />
                        </View>
                    )}
                    <Text className='text-xl font-bold text-gray-900 mb-1'>
                        {user?.fullName || user?.firstName || 'Người dùng'}
                    </Text>
                    <Text className='text-gray-600'>
                        {user?.primaryEmailAddress?.emailAddress || ''}
                    </Text>
                </View>

                {/* Menu Items */}
                <View className='mx-4'>
                    {menuItems.map((item, index) => {
                        const IconComponent = item.iconSet === 'MaterialIcons' ? MaterialIcons : Ionicons;
                        return (
                            <TouchableOpacity
                                key={index}
                                onPress={item.onPress}
                                className='flex-row items-center bg-white px-4 py-4 mb-2 rounded-xl shadow-sm'
                                activeOpacity={0.7}
                            >
                                <View className='w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-4'>
                                    <IconComponent name={item.icon as any} size={20} color="#6B7280" />
                                </View>
                                <Text className='flex-1 text-gray-900 text-base'>
                                    {item.label}
                                </Text>
                                {item.badge !== null && (
                                    <View className='bg-blue-500 rounded-full px-2 py-1 min-w-[24px] items-center justify-center'>
                                        <Text className='text-white text-xs font-bold'>
                                            {item.badge}
                                        </Text>
                                    </View>
                                )}
                                <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                            </TouchableOpacity>
                        );
                    })}

                    {/* Logout Button */}
                    <TouchableOpacity
                        onPress={handleSignOut}
                        disabled={isSigningOut}
                        className='flex-row items-center bg-white px-4 py-4 mb-2 rounded-xl shadow-sm'
                        activeOpacity={0.7}
                    >
                        <View className='w-10 h-10 rounded-full bg-red-100 items-center justify-center mr-4'>
                            {isSigningOut ? (
                                <ActivityIndicator size="small" color="#EF4444" />
                            ) : (
                                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                            )}
                        </View>
                        <Text className='flex-1 text-red-600 text-base font-medium'>
                            {isSigningOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

        </AppWrapper>
    );
}
