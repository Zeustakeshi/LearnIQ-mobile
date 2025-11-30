import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';

interface LearningProgressProps {
    cupsEarned: number;
    totalCups: number;
    lessonsCompleted: number;
    totalLessons: number;
}

const LearningProgress: React.FC<LearningProgressProps> = ({
    cupsEarned,
    totalCups,
    lessonsCompleted,
    totalLessons,
}) => {
    const cupsProgress = totalCups > 0 ? (cupsEarned / totalCups) * 100 : 0;
    const lessonsProgress = totalLessons > 0 ? (lessonsCompleted / totalLessons) * 100 : 0;

    const cupsAnimatedWidth = useRef(new Animated.Value(0)).current;
    const lessonsAnimatedWidth = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();

        Animated.timing(cupsAnimatedWidth, {
            toValue: cupsProgress,
            duration: 1000,
            delay: 300,
            useNativeDriver: false,
        }).start();

        Animated.timing(lessonsAnimatedWidth, {
            toValue: lessonsProgress,
            duration: 1000,
            delay: 500,
            useNativeDriver: false,
        }).start();
    }, [cupsProgress, lessonsProgress]);


    const lessonsWidthInterpolated = lessonsAnimatedWidth.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    return (
        <Animated.View
            style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
            }}
            className="bg-white rounded-2xl p-6 mx-4 my-4 border border-slate-200"
        >
            <Text className="text-xl font-bold text-gray-800 mb-6">Tiến độ học</Text>
            {/* Số cup đã đạt */}
            <View className="mb-6">
                <View className="flex-row items-center justify-between mb-3">
                    <Text className="text text-gray-600">Số cúp đã đạt</Text>
                    <View className="flex-row items-center">
                        <Text className="text-lg mr-2">🏆</Text>
                        <Text className="text-lg font-semibold text-gray-800">
                            {cupsEarned}/{totalCups}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Số bài học đã hoàn thành */}
            <View>
                <View className="flex-row items-center justify-between mb-3">
                    <Text className="text text-gray-600">Số bài học đã học</Text>
                    <View className="flex-row items-center">
                        <Text className="text-xl font-semibold text-gray-800">
                            {lessonsCompleted}/{totalLessons}
                        </Text>
                    </View>
                </View>

                {/* Progress Bar cho Lessons */}
                <View className='flex-row gap-3 items-center'>
                    <View className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <Animated.View
                            style={{
                                width: lessonsWidthInterpolated,
                            }}
                            className="h-full bg-green-500 rounded-full"
                        />
                    </View>
                    <Text className="text-sm text-gray-500 mt-1 text-right">
                        {lessonsProgress.toFixed(0)}%
                    </Text>
                </View>
            </View>
        </Animated.View>
    );
};

export default LearningProgress;
