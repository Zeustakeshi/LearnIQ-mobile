import Header from '@/components/Header';
import AppWrapper from '@/components/wrapper/AppWrapper';
import Explore from '@/module/home/explore';
import Greeting from '@/module/home/Greeting';
import MyCourse from '@/module/home/myCourse';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function HomeTab() {
    const router = useRouter()
    return (
        <>
            <AppWrapper className='pt-12'>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    stickyHeaderIndices={[0]}
                >
                    <Header />
                    <Greeting />
                    <TouchableOpacity
                        className="bg-indigo-600 mx-4 p-4 rounded-xl shadow-md mb-4 flex-row items-center justify-between"
                        onPress={() => router.push('/study-plan')}
                    >
                        <View>
                            <Text className="text-white font-bold text-lg">AI Study Planner</Text>
                            <Text className="text-indigo-100">Create your personalized schedule</Text>
                        </View>
                        <Feather name="calendar" size={24} color="white" />
                    </TouchableOpacity>
                    {/* <SeedButton /> */}
                    <Explore />
                    <MyCourse />
                    {/* Nội dung khác của trang chủ sẽ ở đây */}

                </ScrollView>
            </AppWrapper>
            <StatusBar style="dark" />
        </>
    );
}
