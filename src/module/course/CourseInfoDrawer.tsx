import { Feather } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Dimensions, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DRAWER_HEIGHT = SCREEN_HEIGHT * 0.7;
const CLOSE_THRESHOLD = 100;

interface CourseInfo {
    name: string;
    lessonCount: number;
    teacher: string;
    memberCount: number;
}

interface CourseInfoDrawerProps {
    visible: boolean;
    onClose: () => void;
    courseInfo: CourseInfo;
}

const CourseInfoDrawer: React.FC<CourseInfoDrawerProps> = ({
    visible,
    onClose,
    courseInfo,
}) => {
    const translateY = useSharedValue(DRAWER_HEIGHT);
    const opacity = useSharedValue(0);

    useEffect(() => {
        if (visible) {
            translateY.value = withSpring(0, { damping: 20, stiffness: 90 });
            opacity.value = withTiming(1, { duration: 250 });
        } else {
            translateY.value = withTiming(DRAWER_HEIGHT, { duration: 250 });
            opacity.value = withTiming(0, { duration: 250 });
        }
    }, [visible]);

    const gesture = Gesture.Pan()
        .onUpdate((event: any) => {
            if (event.translationY > 0) {
                translateY.value = event.translationY;
            }
        })
        .onEnd((event: any) => {
            if (event.translationY > CLOSE_THRESHOLD || event.velocityY > 500) {
                translateY.value = withTiming(DRAWER_HEIGHT, { duration: 250 });
                opacity.value = withTiming(0, { duration: 250 });
                runOnJS(onClose)();
            } else {
                translateY.value = withSpring(0, { damping: 20, stiffness: 90 });
            }
        });

    const animatedDrawerStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const animatedOverlayStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    const handleOverlayPress = () => {
        translateY.value = withTiming(DRAWER_HEIGHT, { duration: 250 });
        opacity.value = withTiming(0, { duration: 250 });
        setTimeout(onClose, 250);
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.container}>
                <Animated.View style={[styles.overlay, animatedOverlayStyle]}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={handleOverlayPress} />
                </Animated.View>

                <GestureDetector gesture={gesture}>
                    <Animated.View style={[styles.drawer, animatedDrawerStyle]}>
                        {/* Drag Handle */}
                        <View style={styles.dragHandleContainer}>
                            <View style={styles.dragHandle} />
                        </View>

                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.headerTitle}>Thông tin khóa học</Text>
                            <Pressable onPress={onClose} style={styles.closeButton}>
                                <Feather name="x" size={24} color="#000" />
                            </Pressable>
                        </View>

                        {/* Content */}
                        <View style={styles.content}>
                            {/* Tên khóa học */}
                            <View style={styles.infoRow}>
                                <View style={styles.iconContainer}>
                                    <Feather name="book" size={20} color="#3b82f6" />
                                </View>
                                <View style={styles.infoText}>
                                    <Text style={styles.label}>Tên khóa học</Text>
                                    <Text style={styles.value}>{courseInfo.name}</Text>
                                </View>
                            </View>

                            {/* Số lượng bài học */}
                            <View style={styles.infoRow}>
                                <View style={styles.iconContainer}>
                                    <Feather name="list" size={20} color="#10b981" />
                                </View>
                                <View style={styles.infoText}>
                                    <Text style={styles.label}>Số lượng bài học</Text>
                                    <Text style={styles.value}>{courseInfo.lessonCount} bài học</Text>
                                </View>
                            </View>

                            {/* Giáo viên */}
                            <View style={styles.infoRow}>
                                <View style={styles.iconContainer}>
                                    <Feather name="user" size={20} color="#f59e0b" />
                                </View>
                                <View style={styles.infoText}>
                                    <Text style={styles.label}>Giáo viên</Text>
                                    <Text style={styles.value}>{courseInfo.teacher}</Text>
                                </View>
                            </View>

                            {/* Số lượng thành viên */}
                            <View style={styles.infoRow}>
                                <View style={styles.iconContainer}>
                                    <Feather name="users" size={20} color="#8b5cf6" />
                                </View>
                                <View style={styles.infoText}>
                                    <Text style={styles.label}>Thành viên tham gia</Text>
                                    <Text style={styles.value}>{courseInfo.memberCount.toLocaleString()} học viên</Text>
                                </View>
                            </View>
                        </View>
                    </Animated.View>
                </GestureDetector>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    drawer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 30,
        height: DRAWER_HEIGHT,
    },
    dragHandleContainer: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    dragHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#d1d5db',
        borderRadius: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
    },
    closeButton: {
        padding: 4,
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f3f4f6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoText: {
        flex: 1,
    },
    label: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 4,
    },
    value: {
        fontSize: 16,
        fontWeight: '500',
        color: '#111827',
    },
});

export default CourseInfoDrawer;
