import { checkStudentExists } from '@/utils/checkStudentExists';
import { useOAuth, useSignIn, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

export default function Login() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });
  const { user } = useUser();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // Đăng nhập bằng Email/Password
  const onSignInPress = async () => {
    if (!isLoaded) return;
    setLoading(true);

    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password: password,
      });

      if (signInAttempt.status === 'complete') {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace('/(tabs)');
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      alert(err.errors?.[0]?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  // Đăng nhập bằng Google
  const onGoogleSignIn = async () => {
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
          // Kiểm tra xem student đã tồn tại trong Firebase chưa
          const studentExists = await checkStudentExists(user.id);

          if (studentExists) {
            console.log('Student already exists in Firebase, redirecting to tabs');
            router.replace('/(tabs)');
          } else {
            console.log('New student, redirecting to welcome');
            router.replace('/welcome');
          }
        } else {
          // Fallback: nếu không lấy được user, dùng logic cũ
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
      alert(err.errors?.[0]?.message || 'Đăng nhập Google thất bại');
    }
  };

  return (
    <View className="relative flex-1 bg-neutral-50">
      {/* Decorative shapes */}
      <View className="absolute right-0 top-0 h-48 w-48 rounded-bl-[100px] bg-primary-700 opacity-70" />
      <View className="absolute bottom-0 left-0 h-20 w-64 rounded-tr-[120px] bg-primary-700 opacity-80" />

      {/* Main content */}
      <View className="flex-1 items-center justify-center px-8">
        <View className="w-full max-w-md">
          {/* Title */}
          <Text className="mb-2 text-3xl font-bold text-neutral-900">Đăng nhập</Text>
          <Text className="mb-8 text-base text-neutral-600">Vui lòng đăng nhập để tiếp tục.</Text>

          {/* Google Sign In Button */}
          <Pressable
            onPress={onGoogleSignIn}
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
                placeholder="user123@email.com"
                placeholderTextColor="#9ca3af"
                onChangeText={setEmailAddress}
                className="ml-3 flex-1 text-base text-neutral-900"
              />
            </View>
          </View>

          {/* Password Input */}
          <View className="mb-2">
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

          {/* Forgot Password */}
          <View className="mb-8 flex-row justify-end">
            <Link href="/(auth)/forgot-password">
              <Text className="text-sm font-medium text-primary-600">QUÊN MẬT KHẨU</Text>
            </Link>
          </View>

          {/* Login Button */}
          <Pressable
            onPress={onSignInPress}
            disabled={loading}
            className="mb-8 flex-row items-center justify-center rounded-full bg-primary-600 px-8 py-4 active:opacity-90 disabled:opacity-70"
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Text className="mr-2 text-base font-bold uppercase tracking-wide text-white">
                  Đăng nhập
                </Text>
                <Ionicons name="arrow-forward" size={20} color="white" />
              </>
            )}
          </Pressable>

          {/* Sign Up Link */}
          <View className="flex-row items-center justify-center">
            <Text className="text-sm text-neutral-600">Chưa có tài khoản? </Text>
            <Link href="/(auth)/register">
              <Text className="text-sm font-semibold text-primary-600">Đăng ký</Text>
            </Link>
          </View>
        </View>
      </View>

      <StatusBar style="dark" />
    </View>
  );
}
