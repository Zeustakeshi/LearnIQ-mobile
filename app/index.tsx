import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // Logic kiểm tra user đã login chưa
    const isFirstTime = true; // Thay bằng logic check AsyncStorage
    const isLoggedIn = false; // Thay bằng logic check auth

    if (isFirstTime) {
      router.replace('/(auth)/welcome');
    } else if (isLoggedIn) {
      router.replace('/(tabs)');
    } else {
      router.replace('/(auth)/login');
    }
  }, []);

  return null;
}
