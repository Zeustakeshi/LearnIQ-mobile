import { getDayLabels, getStreakData, getWeekStreakData, StreakData } from '@/utils/streakManager';
import { useUser } from '@clerk/clerk-expo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

export function useStreak() {
    const { user } = useUser();
    const [streakData, setStreakData] = useState<StreakData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadStreakData = async () => {
        if (!user?.id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const data = await getStreakData(user.id);
            setStreakData(data);
            setError(null);
        } catch (err) {
            console.error('Error loading streak data:', err);
            setError('Không thể tải dữ liệu streak');
        } finally {
            setLoading(false);
        }
    };

    // Tự động load lại data khi màn hình được focus
    useFocusEffect(
        useCallback(() => {
            loadStreakData();
        }, [user?.id])
    );

    useEffect(() => {
        loadStreakData();
    }, [user?.id]);

    const getWeekData = () => {
        if (!streakData) {
            return {
                days: [],
                completed: [],
                currentDayIndex: 0,
                dayLabels: [],
            };
        }

        const weekData = getWeekStreakData(streakData);
        const dayLabels = getDayLabels(weekData.days);

        return {
            ...weekData,
            dayLabels,
        };
    };

    return {
        streakData,
        loading,
        error,
        reload: loadStreakData,
        getWeekData,
    };
}
