import { joinCourse } from '@/utils/joinCourse';
import { useUser } from '@clerk/clerk-expo';
import LottieView from 'lottie-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Modal, Pressable, Text, TextInput, View } from 'react-native';

interface BannerProps {
    onCourseJoined?: () => void;
}

const Banner = ({ onCourseJoined }: BannerProps) => {
    const { user } = useUser();
    const [modalVisible, setModalVisible] = useState(false);
    const [courseCode, setCourseCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current
    const slideAnim = useRef(new Animated.Value(30)).current
    const scaleAnim = useRef(new Animated.Value(0.95)).current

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

    return <Animated.View
        style={{
            opacity: fadeAnim,
            transform: [
                { translateY: slideAnim },
                { scale: scaleAnim }
            ]
        }}
        className="rounded-3xl  p-5 mb-5"
    >
        <View className="flex-row items-center">
            <View className='flex-1 mr-5'>
                <Text className="text-slate-900 text-2xl font-bold mb-1 leading-tight">
                    Khám phá các lớp học của bạn
                </Text>
                <Text className="text-slate-600 text-sm mb-4 leading-relaxed">
                    Bắt đầu tham gia khóa học từ thầy cô của bạn
                </Text>
                <Pressable
                    className="bg-primary-600 rounded-2xl py-3 items-center active:bg-primary-700"
                    onPress={() => setModalVisible(true)}
                >
                    <Text className="text-white font-bold ">
                        Tham gia khóa học
                    </Text>
                </Pressable>
            </View>

            <LottieView
                style={{
                    width: 100,
                    height: 100,
                    marginTop: 20,
                }}
                source={require("../../assets/my_course_banner.json")} autoPlay loop />
        </View>

        <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
            <View className="flex-1 justify-center items-center bg-black/50">
                <View className="bg-white rounded-3xl p-6 w-[85%] shadow-lg">
                    <Text className="text-2xl font-bold text-slate-900 mb-2">
                        Tham gia khóa học
                    </Text>
                    <Text className="text-slate-600 mb-6">
                        Nhập mã khóa học mà thầy cô đã cung cấp cho bạn
                    </Text>

                    <TextInput
                        className="border-2 border-slate-200 rounded-2xl px-4 py-3 mb-6 text-base"
                        placeholder="Nhập mã khóa học"
                        value={courseCode}
                        onChangeText={setCourseCode}
                        autoCapitalize="characters"
                    />

                    <View className="flex-row gap-3">
                        <Pressable
                            className="flex-1 bg-slate-200 rounded-2xl py-3 items-center"
                            onPress={() => {
                                setModalVisible(false);
                                setCourseCode('');
                            }}
                        >
                            <Text className="text-slate-700 font-semibold">
                                Hủy
                            </Text>
                        </Pressable>

                        <Pressable
                            className="flex-1 bg-primary-600 rounded-2xl py-3 items-center"
                            disabled={isJoining || !courseCode.trim()}
                            onPress={async () => {
                                if (!user?.id) {
                                    Alert.alert('Lỗi', 'Vui lòng đăng nhập để tham gia khóa học');
                                    return;
                                }

                                setIsJoining(true);

                                try {
                                    const result = await joinCourse(user.id, courseCode);

                                    if (result.success) {
                                        Alert.alert(
                                            'Thành công!',
                                            result.message,
                                            [
                                                {
                                                    text: 'OK',
                                                    onPress: () => {
                                                        setModalVisible(false);
                                                        setCourseCode('');
                                                        // Gọi callback để refresh danh sách khóa học
                                                        onCourseJoined?.();
                                                    }
                                                }
                                            ]
                                        );
                                    } else {
                                        Alert.alert('Thông báo', result.message);
                                    }
                                } catch (error) {
                                    Alert.alert('Lỗi', 'Có lỗi xảy ra khi tham gia khóa học');
                                } finally {
                                    setIsJoining(false);
                                }
                            }}
                        >
                            {isJoining ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text className="text-white font-bold">
                                    Tham gia
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    </Animated.View>
}

export default Banner