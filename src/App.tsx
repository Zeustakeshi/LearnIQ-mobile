import { ScreenContent } from '@/components/ScreenContent';
import { StatusBar } from 'expo-status-bar';

import '@/global.css';
import { Pressable, Text } from 'react-native';

export default function App() {
  return (
    <>
      <ScreenContent title="Home" path="App.tsx">
        <Pressable>
          <Text className="font-semibold text-slate-500 ">xin chào</Text>
        </Pressable>
      </ScreenContent>
      <StatusBar style="auto" />
    </>
  );
}
