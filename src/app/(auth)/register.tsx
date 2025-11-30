import { checkStudentExists } from '@/utils/checkStudentExists';
import { createStudent } from '@/utils/createStudent';
import { useOAuth, useSignUp, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

export default function Register() {
    const { signUp, setActive, isLoaded } = useSignUp();
    const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });
    const { user } = useUser();
    const router = useRouter();

    const [fullName, setFullName] = React.useState('');
    const [emailAddress, setEmailAddress] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');
    const [pendingVerification, setPendingVerification] = React.useState(false);
    const [code, setCode] = React.useState('');
    const [loading, setLoading] = React.useState(false);

    // Đăng ký bằng Email/Password
    const onSignUpPress = async () => {
        if (!isLoaded) return;

        if (password !== confirmPassword) {
            alert('Mật khẩu không khớp');
            return;
        }

        setLoading(true);

        try {
            await signUp.create({
                emailAddress,
                password,
            });

            await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
            setPendingVerification(true);
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2));
            alert(err.errors?.[0]?.message || 'Đăng ký thất bại');
        } finally {
            setLoading(false);
        }
    };

    // Xác thực email
    const onVerifyPress = async () => {
        if (!isLoaded) return;
        setLoading(true);

        try {
            const signUpAttempt = await signUp.attemptEmailAddressVerification({
                code,
            });

            if (signUpAttempt.status === 'complete') {
                await setActive({ session: signUpAttempt.createdSessionId });

                // Tạo student document trên Firebase
                try {
                    await createStudent({
                        userId: signUpAttempt.createdUserId!,
                        email: emailAddress,
                        name: fullName || emailAddress.split('@')[0],
                    });
                } catch (error) {
                    console.error('Failed to create student:', error);
                }

                router.replace('/welcome');
            } else {
                console.error(JSON.stringify(signUpAttempt, null, 2));
            }
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2));
            alert(err.errors?.[0]?.message || 'Xác thực thất bại');
        } finally {
            setLoading(false);
        }
    };

    // Đăng ký bằng Google
    const onGoogleSignUp = async () => {
        try {
            const { createdSessionId, setActive, signUp } = await startOAuthFlow({
                redirectUrl: Linking.createURL('/(tabs)', { scheme: 'my-expo-app' }),
            });

            if (createdSessionId) {
                await setActive!({ session: createdSessionId });

                // Đợi user được load từ Clerk
                let attempts = 0;
                while (!user && attempts < 10) {
                    await new Promise(resolve => setTimeout(resolve, 300));
                    attempts++;
                }

                if (user?.id) {
                    const studentExists = await checkStudentExists(user.id);

                    if (studentExists) {
                        console.log('Student already exists in Firebase, redirecting to tabs');
                        router.replace('/(tabs)');
                    } else {
                        console.log('New student, redirecting to welcome');
                        router.replace('/welcome');
                    }
                } else {
                    console.warn('Could not get user ID, using fallback logic');
                    if (signUp) {
                        router.replace('/welcome');
                    } else {
                        router.replace('/(tabs)');
                    }
                }
            }
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2));
            alert(err.errors?.[0]?.message || 'Đăng ký Google thất bại');
        }
    };

    if (pendingVerification) {
        return (
            <View className="relative flex-1 bg-neutral-50">
                <View className="absolute right-0 top-0 h-48 w-48 rounded-bl-[100px] bg-primary-600 opacity-70" />

                <View className="flex-1 items-center justify-center px-8">
                    <View className="w-full max-w-md">
                        <Text className="mb-2 text-3xl font-bold text-neutral-900">Xác thực Email</Text>
                        <Text className="mb-8 text-base text-neutral-600">
                            Chúng tôi đã gửi mã xác thực đến {emailAddress}
                        </Text>

                        <View className="mb-8">
                            <Text className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                                Mã xác thực
                            </Text>
                            <View className="flex-row items-center rounded-xl bg-white px-4 py-3.5 shadow-sm">
                                <Ionicons name="key-outline" size={20} color="#9ca3af" />
                                <TextInput
                                    value={code}
                                    placeholder="Nhập mã 6 số"
                                    placeholderTextColor="#9ca3af"
                                    onChangeText={setCode}
                                    keyboardType="number-pad"
                                    className="ml-3 flex-1 text-base text-neutral-900"
                                />
                            </View>
                        </View>

                        <Pressable
                            onPress={onVerifyPress}
                            disabled={loading}
                            className="flex-row items-center justify-center rounded-full bg-primary-600 px-8 py-4 active:opacity-90 disabled:opacity-70"
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Text className="mr-2 text-base font-bold uppercase tracking-wide text-white">
                                        Xác thực
                                    </Text>
                                    <Ionicons name="checkmark" size={20} color="white" />
                                </>
                            )}
                        </Pressable>
                    </View>
                </View>

                <StatusBar style="dark" />
            </View>
        );
    }

    return (
        <View className="relative flex-1 bg-neutral-50">
            {/* Decorative shapes */}
            <View className="absolute right-0 top-0 h-48 w-48 rounded-bl-[100px] bg-primary-600 opacity-70" />
            <View className="absolute bottom-0 left-0 h-20 w-[100] rounded-tr-[120px] bg-primary-600 opacity-80" />

            {/* Main content */}
            <View className="flex-1 items-center justify-center px-8 py-8">
                <View className="w-full max-w-md">
                    {/* Back button */}
                    <Pressable onPress={() => router.back()} className="mb-4">
                        <Ionicons name="arrow-back" size={24} color="#6b7280" />
                    </Pressable>

                    {/* Title */}
                    <Text className="mb-8 text-3xl font-bold text-neutral-900">Tạo tài khoản</Text>

                    {/* Google Sign Up Button */}
                    <Pressable
                        onPress={onGoogleSignUp}
                        className="mb-6 flex-row items-center justify-center rounded-xl border border-neutral-300 bg-white px-6 py-3.5 active:opacity-80"
                    >
                        <Text className="mr-2 text-lg">🔍</Text>
                        <Text className="text-center text-base font-medium text-neutral-700">
                            Tiếp tục với Google
                        </Text>
                    </Pressable>

                    <View className="mb-6 flex-row items-center">
                        <View className="h-px flex-1 bg-neutral-300" />
                        <Text className="px-4 text-sm text-neutral-500">hoặc</Text>
                        <View className="h-px flex-1 bg-neutral-300" />
                    </View>

                    {/* Full Name Input */}
                    <View className="mb-4">
                        <Text className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                            Họ và tên
                        </Text>
                        <View className="flex-row items-center rounded-xl bg-white px-4 py-3.5 shadow-sm">
                            <Ionicons name="person-outline" size={20} color="#9ca3af" />
                            <TextInput
                                value={fullName}
                                placeholder="Nguyễn Văn A"
                                placeholderTextColor="#9ca3af"
                                onChangeText={setFullName}
                                className="ml-3 flex-1 text-base text-neutral-900"
                            />
                        </View>
                    </View>

                    {/* Email Input */}
                    <View className="mb-4">
                        <Text className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                            Email
                        </Text>
                        <View className="flex-row items-center rounded-xl bg-white px-4 py-3.5 shadow-sm">
                            <Ionicons name="mail-outline" size={20} color="#9ca3af" />
                            <TextInput
                                autoCapitalize="none"
                                value={emailAddress}
                                placeholder="email@example.com"
                                placeholderTextColor="#9ca3af"
                                onChangeText={setEmailAddress}
                                className="ml-3 flex-1 text-base text-neutral-900"
                            />
                        </View>
                    </View>

                    {/* Password Input */}
                    <View className="mb-4">
                        <Text className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                            Mật khẩu
                        </Text>
                        <View className="flex-row items-center rounded-xl bg-white px-4 py-3.5 shadow-sm">
                            <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
                            <TextInput
                                value={password}
                                placeholder="••••••••"
                                placeholderTextColor="#9ca3af"
                                secureTextEntry={true}
                                onChangeText={setPassword}
                                className="ml-3 flex-1 text-base text-neutral-900"
                            />
                        </View>
                    </View>

                    {/* Confirm Password Input */}
                    <View className="mb-8">
                        <Text className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                            Xác nhận mật khẩu
                        </Text>
                        <View className="flex-row items-center rounded-xl bg-white px-4 py-3.5 shadow-sm">
                            <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" />
                            <TextInput
                                value={confirmPassword}
                                placeholder="••••••••"
                                placeholderTextColor="#9ca3af"
                                secureTextEntry={true}
                                onChangeText={setConfirmPassword}
                                className="ml-3 flex-1 text-base text-neutral-900"
                            />
                        </View>
                    </View>

                    {/* Sign Up Button */}
                    <Pressable
                        onPress={onSignUpPress}
                        disabled={loading}
                        className="mb-8 flex-row items-center justify-center rounded-full bg-primary-600 px-8 py-4 active:opacity-90 disabled:opacity-70"
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Text className="mr-2 text-base font-bold uppercase tracking-wide text-white">
                                    Đăng ký
                                </Text>
                                <Ionicons name="arrow-forward" size={20} color="white" />
                            </>
                        )}
                    </Pressable>

                    {/* Sign In Link */}
                    <View className="flex-row items-center justify-center">
                        <Text className="text-sm text-neutral-600">Đã có tài khoản? </Text>
                        <Link href="/(auth)/login">
                            <Text className="text-sm font-semibold text-primary-600">Đăng nhập</Text>
                        </Link>
                    </View>
                </View>
            </View>

            <StatusBar style="dark" />
        </View>
    );
}
