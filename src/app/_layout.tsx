import '@/global.css';
import '@/lib/firebaseConfig'; // Initialize Firebase early
import '@/polyfills';
import { ClerkProvider } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

SplashScreen.setOptions({
  duration: 2000,
  fade: true,
});

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error('Missing Publishable Key');
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="welcome" />
          <Stack.Screen name="chat-onboarding" />
          <Stack.Screen name="ai-chat" />
          <Stack.Screen name="courses/[courseId]" />
          <Stack.Screen name="study-plan" />
          <Stack.Screen name="courses/[courseId]/lesson/[lessonId]" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </ClerkProvider>
    </GestureHandlerRootView>
  );
}
