import { getStudyPlan } from '@/services/studyPlanService';
import { StudySession } from '@/utils/geminiService';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import LottieView from 'lottie-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

type GreetingProps = {

}

const Greeting = ({ }: GreetingProps) => {
    const { userId } = useAuth();
    const fadeAnim = useRef(new Animated.Value(0)).current
    const slideAnim = useRef(new Animated.Value(30)).current
    const scaleAnim = useRef(new Animated.Value(0.95)).current
    const [todaySession, setTodaySession] = useState<StudySession | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start()
    }, [])

    useEffect(() => {
        loadTodaySession();
    }, [userId]);

    const loadTodaySession = async () => {
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            const plan = await getStudyPlan(userId);
            if (plan && plan.length > 0) {
                const today = new Date().toISOString().split('T')[0];
                const session = plan.find(s => s.date === today);
                setTodaySession(session || null);
            }
        } catch (error) {
            console.error('Error loading today session:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePress = async () => {
        if (todaySession) {
            try {
                // Get lesson to find courseId
                const { doc, getDoc } = await import('firebase/firestore');
                const { db } = await import('@/lib/firebaseConfig');

                const lessonRef = doc(db, 'lessons', todaySession.lessonId);
                const lessonSnap = await getDoc(lessonRef);

                if (lessonSnap.exists()) {
                    const courseId = lessonSnap.data().course_id;
                    router.push(`/courses/${courseId}/lesson/${todaySession.lessonId}`);
                } else {
                    // Fallback to explore if lesson not found
                    router.push('/explore');
                }
            } catch (error) {
                console.error('Error navigating to lesson:', error);
                router.push('/explore');
            }
        } else {
            // Navigate to explore or courses
            router.push('/explore');
        }
    };

    if (loading) {
        return null; // Or a skeleton loader
    }

    return <Animated.View
        style={{
            opacity: fadeAnim,
            transform: [
                { translateY: slideAnim },
                { scale: scaleAnim }
            ]
        }}
        className="border border-slate-200 rounded-3xl p-5"
    >
        <View className="flex-row items-center">
            <View className='flex-1 mr-5'>
                {todaySession ? (
                    <>
                        <View className="flex-row items-center gap-2 mb-1">
                            <Ionicons name="calendar" size={20} color="#3B82F6" />
                            <Text className="text-blue-600 text-xs font-semibold">
                                Lịch học hôm nay
                            </Text>
                        </View>
                        <Text className="text-slate-900 text-xl font-bold mb-1 leading-tight">
                            {todaySession.lessonName}
                        </Text>
                        <Text className="text-slate-500 text-xs mb-1">
                            {todaySession.courseName}
                        </Text>
                        <Text className="text-slate-600 text-sm mb-2 leading-relaxed">
                            {todaySession.description}
                        </Text>
                        <View className="flex-row items-center gap-1">
                            <Ionicons name="time-outline" size={14} color="#64748B" />
                            <Text className="text-slate-500 text-xs">
                                {todaySession.startTime} - {todaySession.endTime}
                            </Text>
                        </View>
                    </>
                ) : (
                    <>
                        <Text className="text-slate-900 text-2xl font-bold mb-1 leading-tight">
                            Bắt đầu học ngay!
                        </Text>
                        <Text className="text-slate-600 text-sm mb-4 leading-relaxed">
                            Mỗi bài học là một bước tiến. Hãy bắt đầu ngay hôm nay và khám phá tiềm năng của bạn!
                        </Text>
                    </>
                )}
            </View>

            <LottieView
                style={{
                    width: 100,
                    height: 100,
                    marginTop: 20,
                }}
                source={require("../../assets/home_banner.json")} autoPlay loop />
        </View>
        <Pressable
            onPress={handlePress}
            className="bg-primary-600 rounded-2xl py-3 items-center active:bg-primary-700 mt-4"
        >
            <Text className="text-white font-bold">
                {todaySession ? 'Đi tới bài học' : 'Khám phá bài học'}
            </Text>
        </Pressable>
    </Animated.View>
}

export default Greeting
