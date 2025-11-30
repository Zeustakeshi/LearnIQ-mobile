import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import { getStudyPlan, saveStudyPlan } from '@/services/studyPlanService';
import { generateStudyPlan, StudySession } from '@/utils/geminiService';
import { useAuth } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';

LocaleConfig.locales['vi'] = {
    monthNames: [
        'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
    ],
    monthNamesShort: ['Th.1', 'Th.2', 'Th.3', 'Th.4', 'Th.5', 'Th.6', 'Th.7', 'Th.8', 'Th.9', 'Th.10', 'Th.11', 'Th.12'],
    dayNames: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
    dayNamesShort: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
    today: "Hôm nay"
};
LocaleConfig.defaultLocale = 'vi';

const DAYS = [
    { key: 'Monday', label: 'T2' },
    { key: 'Tuesday', label: 'T3' },
    { key: 'Wednesday', label: 'T4' },
    { key: 'Thursday', label: 'T5' },
    { key: 'Friday', label: 'T6' },
    { key: 'Saturday', label: 'T7' },
    { key: 'Sunday', label: 'CN' },
];

const DURATION_OPTIONS = [
    { label: '30 phút', value: 30 },
    { label: '1 tiếng', value: 60 },
    { label: '2 tiếng', value: 120 },
    { label: '3 tiếng', value: 180 },
    { label: '4 tiếng', value: 240 },
];

interface TimePickerState {
    day: string;
    type: 'start' | 'end';
    show: boolean;
}

export default function StudyPlanScreen() {
    const { userId } = useAuth();
    const [availableTime, setAvailableTime] = useState<Record<string, string[]>>({});
    const [loading, setLoading] = useState(false);
    const [plan, setPlan] = useState<StudySession[]>([]);
    const [timePicker, setTimePicker] = useState<TimePickerState>({ day: '', type: 'start', show: false });
    const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set());
    const [preferredDuration, setPreferredDuration] = useState(60);
    const [viewMode, setViewMode] = useState<'loading' | 'create' | 'calendar'>('loading');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        checkExistingPlan();
    }, []);

    const checkExistingPlan = async () => {
        if (!userId) return;
        try {
            const existingPlan = await getStudyPlan(userId);
            if (existingPlan && existingPlan.length > 0) {
                setPlan(existingPlan);
                setViewMode('calendar');
            } else {
                setViewMode('create');
            }
        } catch (error) {
            console.error('Error checking plan:', error);
            setViewMode('create');
        }
    };

    const toggleDay = (dayKey: string) => {
        setSelectedDays(prev => {
            const newSet = new Set(prev);
            if (newSet.has(dayKey)) {
                newSet.delete(dayKey);
                setAvailableTime(prev => {
                    const newTime = { ...prev };
                    delete newTime[dayKey];
                    return newTime;
                });
            } else {
                newSet.add(dayKey);
                setAvailableTime(prev => ({
                    ...prev,
                    [dayKey]: ['09:00', '17:00']
                }));
            }
            return newSet;
        });
    };

    const showTimePicker = (day: string, type: 'start' | 'end') => {
        setTimePicker({ day, type, show: true });
    };

    const handleTimeChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setTimePicker(prev => ({ ...prev, show: false }));
        }

        if (selectedDate && timePicker.day) {
            const hours = selectedDate.getHours().toString().padStart(2, '0');
            const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
            const timeString = `${hours}:${minutes}`;

            setAvailableTime(prev => {
                const current = prev[timePicker.day] || ['09:00', '17:00'];
                const newTime = [...current];
                if (timePicker.type === 'start') newTime[0] = timeString;
                else newTime[1] = timeString;
                return { ...prev, [timePicker.day]: newTime };
            });
        }
    };

    const getTimeDate = (timeString: string): Date => {
        const [hours, minutes] = timeString.split(':').map(Number);
        const date = new Date();
        date.setHours(hours);
        date.setMinutes(minutes);
        return date;
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        return `${days[date.getDay()]}, ${date.getDate()}/${date.getMonth() + 1}`;
    };

    const handleGenerate = async () => {
        if (selectedDays.size === 0) {
            Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một ngày học.');
            return;
        }

        if (!userId) {
            Alert.alert('Lỗi', 'Vui lòng đăng nhập để tạo lịch học.');
            return;
        }

        setLoading(true);
        try {
            const result = await generateStudyPlan(availableTime, preferredDuration, userId);
            setPlan(result.plan);

            // Save to Firebase
            await saveStudyPlan(userId, result.plan);

            // Delay view mode change to avoid navigation context error
            setTimeout(() => {
                setViewMode('calendar');
            }, 100);
        } catch (error: any) {
            const errorMessage = error?.message || 'Không thể tạo lịch học. Vui lòng thử lại.';
            Alert.alert('Lỗi', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const renderPlan = () => {
        if (!plan.length) return null;

        const groupedByDate = plan.reduce((acc, session) => {
            if (!acc[session.date]) acc[session.date] = [];
            acc[session.date].push(session);
            return acc;
        }, {} as Record<string, StudySession[]>);

        return (
            <View className="mt-6">
                <View className="flex-row items-center gap-2 mb-4">
                    <Ionicons name="calendar-outline" size={22} color="#3B82F6" />
                    <Text className="text-lg font-bold text-gray-800">Lịch học của bạn</Text>
                </View>
                {Object.entries(groupedByDate).map(([date, sessions]) => (
                    <View key={date} className="mb-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <View className="bg-blue-50 px-4 py-2.5 border-b border-blue-100">
                            <Text className="text-sm font-bold text-blue-900">{formatDate(date)}</Text>
                        </View>
                        <View className="p-3">
                            {sessions.map((session, index) => (
                                <View
                                    key={index}
                                    className={`border-l-4 border-blue-500 pl-3 ${index < sessions.length - 1 ? 'mb-3 pb-3 border-b border-gray-100' : ''}`}
                                >
                                    <View className="flex-row items-center gap-1.5 mb-1">
                                        <Feather name="clock" size={12} color="#6B7280" />
                                        <Text className="text-xs font-bold text-gray-700">{session.startTime} - {session.endTime}</Text>
                                    </View>
                                    <Text className="text-sm font-semibold text-gray-900 mb-0.5">{session.lessonName}</Text>
                                    <Text className="text-xs text-blue-600 mb-1">{session.courseName}</Text>
                                    <Text className="text-xs text-gray-500 leading-4">{session.description}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                ))}
            </View>
        );
    };

    const renderCalendarView = () => {
        const markedDates = plan.reduce((acc, session) => {
            acc[session.date] = { marked: true, dotColor: '#3B82F6' };
            if (session.date === selectedDate) {
                acc[session.date] = { ...acc[session.date], selected: true, selectedColor: '#3B82F6' };
            }
            return acc;
        }, {} as any);

        // Ensure selected date is marked as selected even if no session
        if (!markedDates[selectedDate]) {
            markedDates[selectedDate] = { selected: true, selectedColor: '#3B82F6' };
        }

        const selectedSessions = plan.filter(s => s.date === selectedDate);

        return (
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="bg-white mb-4 shadow-sm">
                    <Calendar
                        current={selectedDate}
                        onDayPress={(day: any) => setSelectedDate(day.dateString)}
                        markedDates={markedDates}
                        theme={{
                            selectedDayBackgroundColor: '#3B82F6',
                            todayTextColor: '#3B82F6',
                            arrowColor: '#3B82F6',
                        }}
                    />
                </View>

                <View className="px-4 pb-8">
                    <Text className="text-lg font-bold text-gray-800 mb-4">
                        Lịch học ngày {formatDate(selectedDate)}
                    </Text>

                    {selectedSessions.length === 0 ? (
                        <View className="items-center justify-center py-8 bg-white rounded-2xl border border-gray-100">
                            <Ionicons name="calendar-outline" size={48} color="#E5E7EB" />
                            <Text className="text-gray-500 mt-2">Không có lịch học nào</Text>
                        </View>
                    ) : (
                        selectedSessions.map((session, index) => (
                            <View key={index} className="mb-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 border-l-4 border-l-blue-500">
                                <View className="flex-row items-center gap-2 mb-2">
                                    <View className="bg-blue-50 px-2 py-1 rounded-md">
                                        <Text className="text-xs font-bold text-blue-600">
                                            {session.startTime} - {session.endTime}
                                        </Text>
                                    </View>
                                    <Text className="text-xs text-gray-500 flex-1 text-right">{session.courseName}</Text>
                                </View>
                                <Text className="text-base font-bold text-gray-800 mb-1">{session.lessonName}</Text>
                                <Text className="text-sm text-gray-600">{session.description}</Text>
                            </View>
                        ))
                    )}

                    <Pressable
                        onPress={() => {
                            Alert.alert(
                                "Tạo lịch mới",
                                "Bạn có chắc muốn tạo lại lịch học mới? Lịch cũ sẽ bị thay thế.",
                                [
                                    { text: "Hủy", style: "cancel" },
                                    { text: "Tạo mới", onPress: () => setViewMode('create') }
                                ]
                            );
                        }}
                        className="mt-6 flex-row items-center justify-center gap-2 py-3"
                    >
                        <Ionicons name="refresh" size={18} color="#6B7280" />
                        <Text className="text-gray-500 font-medium">Tạo lại lịch học</Text>
                    </Pressable>
                </View>
            </ScrollView>
        );
    };

    if (viewMode === 'loading') {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Lịch học AI</SceenHeaderBack>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                </View>
            </AppWrapper>
        );
    }

    if (viewMode === 'calendar') {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Lịch học AI</SceenHeaderBack>
                {renderCalendarView()}
            </AppWrapper>
        );
    }

    return (
        <AppWrapper className="pt-12">
            <SceenHeaderBack>Lịch học AI</SceenHeaderBack>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-4">
                    <View className="bg-indigo-50 rounded-2xl p-4 mb-4">
                        <View className="flex-row items-center gap-3">
                            <View className="w-10 h-10 rounded-full bg-indigo-600 items-center justify-center">
                                <Ionicons name="sparkles" size={20} color="#fff" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-base font-bold text-gray-800">AI Study Planner</Text>
                                <Text className="text-xs text-gray-600">Tạo lịch học phù hợp</Text>
                            </View>
                        </View>
                    </View>

                    <View className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
                        <View className="flex-row items-center gap-2 mb-3">
                            <Feather name="calendar" size={18} color="#3B82F6" />
                            <Text className="text-sm font-bold text-gray-800">Chọn ngày học</Text>
                        </View>

                        <View className="flex-row flex-wrap gap-2 mb-3">
                            {DAYS.map(day => (
                                <Pressable
                                    key={day.key}
                                    onPress={() => toggleDay(day.key)}
                                    className={`px-3 py-2 rounded-lg border-2 ${selectedDays.has(day.key)
                                        ? 'bg-blue-600 border-blue-600'
                                        : 'bg-white border-gray-200'
                                        }`}
                                >
                                    <Text className={`text-sm font-semibold ${selectedDays.has(day.key) ? 'text-white' : 'text-gray-600'
                                        }`}>
                                        {day.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        {Array.from(selectedDays).length > 0 && (
                            <View className="border-t border-gray-200 pt-3 mt-1">
                                <Text className="text-xs font-semibold text-gray-700 mb-2">Thời gian học</Text>
                                {Array.from(selectedDays).map(dayKey => {
                                    const day = DAYS.find(d => d.key === dayKey);
                                    if (!day) return null;

                                    return (
                                        <View key={dayKey} className="mb-2">
                                            <Text className="text-xs text-gray-600 mb-1.5">{day.label}</Text>
                                            <View className="flex-row items-center gap-2">
                                                <Pressable
                                                    onPress={() => showTimePicker(dayKey, 'start')}
                                                    className="flex-1 border-2 border-gray-200 rounded-lg p-2.5 bg-gray-50 flex-row items-center justify-between"
                                                >
                                                    <Text className="text-sm text-gray-800 font-medium">
                                                        {availableTime[dayKey]?.[0] || '09:00'}
                                                    </Text>
                                                    <Feather name="clock" size={14} color="#6B7280" />
                                                </Pressable>

                                                <Feather name="arrow-right" size={14} color="#9CA3AF" />

                                                <Pressable
                                                    onPress={() => showTimePicker(dayKey, 'end')}
                                                    className="flex-1 border-2 border-gray-200 rounded-lg p-2.5 bg-gray-50 flex-row items-center justify-between"
                                                >
                                                    <Text className="text-sm text-gray-800 font-medium">
                                                        {availableTime[dayKey]?.[1] || '17:00'}
                                                    </Text>
                                                    <Feather name="clock" size={14} color="#6B7280" />
                                                </Pressable>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        )}

                        <Pressable
                            className={`mt-3 p-3 rounded-xl items-center flex-row justify-center gap-2 ${loading || selectedDays.size === 0
                                ? 'bg-gray-300'
                                : 'bg-blue-600 active:bg-blue-700'
                                }`}
                            onPress={handleGenerate}
                            disabled={loading || selectedDays.size === 0}
                        >
                            {loading ? (
                                <>
                                    <ActivityIndicator color="white" size="small" />
                                    <Text className="text-white font-bold text-sm ml-2">Đang tạo...</Text>
                                </>
                            ) : (
                                <>
                                    <Ionicons name="sparkles" size={18} color="#fff" />
                                    <Text className="text-white font-bold text-sm">Tạo lịch học</Text>
                                </>
                            )}
                        </Pressable>
                    </View>

                    <View className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
                        <View className="flex-row items-center gap-2 mb-3">
                            <Feather name="clock" size={18} color="#3B82F6" />
                            <Text className="text-sm font-bold text-gray-800">Thời lượng mỗi buổi học</Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                            {DURATION_OPTIONS.map((option) => (
                                <Pressable
                                    key={option.value}
                                    onPress={() => setPreferredDuration(option.value)}
                                    className={`px-3 py-2 rounded-lg border-2 ${preferredDuration === option.value
                                        ? 'bg-blue-600 border-blue-600'
                                        : 'bg-white border-gray-200'
                                        }`}
                                >
                                    <Text className={`text-sm font-semibold ${preferredDuration === option.value ? 'text-white' : 'text-gray-600'
                                        }`}>
                                        {option.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    {timePicker.show && (
                        <>
                            <DateTimePicker
                                value={getTimeDate(
                                    availableTime[timePicker.day]?.[timePicker.type === 'start' ? 0 : 1] || '09:00'
                                )}
                                mode="time"
                                is24Hour={true}
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={handleTimeChange}
                            />
                            {Platform.OS === 'ios' && (
                                <View className="bg-white rounded-t-3xl p-4 border-t border-gray-200">
                                    <Pressable
                                        onPress={() => setTimePicker(prev => ({ ...prev, show: false }))}
                                        className="bg-blue-600 rounded-xl p-3 items-center"
                                    >
                                        <Text className="text-white font-bold">Xong</Text>
                                    </Pressable>
                                </View>
                            )}
                        </>
                    )}
                </View>
            </ScrollView>
        </AppWrapper>
    );
}
