import { createStudent } from '@/utils/createStudent';
import { useUser } from '@clerk/clerk-expo';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import * as Animatable from 'react-native-animatable';

export default function Welcome() {
    const router = useRouter();
    const { user, isLoaded } = useUser();
    const [isCreatingStudent, setIsCreatingStudent] = useState(false);
    const [studentCreated, setStudentCreated] = useState(false);

    // Tạo student document khi component mount
    useEffect(() => {
        if (!isLoaded || !user || studentCreated || isCreatingStudent) {
            return;
        }

        const createStudentAsync = async () => {
            setIsCreatingStudent(true);
            try {
                const email = user.primaryEmailAddress?.emailAddress;
                const userId = user.id;

                console.log('Creating student in welcome screen:', { email, userId });

                if (email && userId) {
                    const firstName = user.firstName || '';
                    const lastName = user.lastName || '';
                    const fullName = firstName && lastName
                        ? `${firstName} ${lastName}`
                        : firstName || '';

                    await createStudent({
                        userId: userId,
                        email: email,
                        name: fullName || undefined,
                        avatar: user.imageUrl || undefined,
                    });
                    console.log('Student created successfully in welcome screen');
                    setStudentCreated(true);
                } else {
                    console.warn('Missing email or userId in welcome screen:', { email, userId });
                    setStudentCreated(true); // Skip creation
                }
            } catch (error) {
                console.error('Failed to create student in welcome screen:', error);
                setStudentCreated(true); // Continue anyway
            } finally {
                setIsCreatingStudent(false);
            }
        };

        createStudentAsync();
    }, [isLoaded, user, studentCreated, isCreatingStudent]);

    const handleContinue = () => {
        router.push('/chat-onboarding');
    };

    return (
        <View className="flex-1">
            <LinearGradient
                colors={['#3216c2ff', '#174ac2ff', '#4a76c2ff']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                className="flex-1">
                <View className="flex-1 px-6">
                    {/* Text content at top with fade in animation */}
                    <Animatable.View animation="fadeInDown" delay={300} className="pt-40">
                        <Text className="mb-3 text-center text-3xl font-bold leading-tight text-white">
                            Bạn học ảo AI
                        </Text>
                        <Text className="text-center text-xl font-bold leading-tight text-white">
                            Bản sao chính xác của bạn
                        </Text>
                        <Text className="text-center text-xl font-bold leading-tight text-white">
                            Đồng hành cùng bạn trong học tập
                        </Text>
                    </Animatable.View>

                    {/* Illustration with bounce and pulse animation */}
                    <View className="flex-1 items-center justify-center">
                        <Animatable.Image
                            animation="bounceIn"
                            delay={600}
                            duration={1200}
                            easing="ease-out"
                            source={require('@/assets/koala_egg.png')}
                            className="h-60 w-full"
                            resizeMode="contain"
                        />
                    </View>

                    {/* Continue button with fade in animation */}
                    <Animatable.View animation="fadeInUp" delay={900} className="pb-12">
                        <Pressable
                            onPress={handleContinue}
                            disabled={isCreatingStudent}
                            className="rounded-full bg-white px-8 py-4 shadow-lg active:opacity-80">
                            {isCreatingStudent ? (
                                <View className="flex-row items-center justify-center gap-2">
                                    <ActivityIndicator size="small" color="#2563eb" />
                                    <Text className="text-center text-lg font-bold text-blue-600">
                                        Đang thiết lập...
                                    </Text>
                                </View>
                            ) : (
                                <Text className="text-center text-lg font-bold text-blue-600">Tiếp tục</Text>
                            )}
                        </Pressable>
                    </Animatable.View>
                </View>
            </LinearGradient>

            <StatusBar style="light" />
        </View>
    );
}
