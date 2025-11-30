import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export interface StreakData {
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string; // ISO date string (YYYY-MM-DD)
    streakHistory: { [date: string]: boolean }; // date -> completed
}

/**
 * Lấy ngày hiện tại theo định dạng YYYY-MM-DD (Local Time)
 */
function getTodayDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Tính số ngày giữa 2 ngày (YYYY-MM-DD)
 */
function getDaysDifference(date1: string, date2: string): number {
    // Parse manually to avoid timezone issues with Date constructor
    const d1 = new Date(date1 + 'T00:00:00');
    const d2 = new Date(date2 + 'T00:00:00');
    
    // Reset hours to ensure pure date difference
    d1.setHours(0, 0, 0, 0);
    d2.setHours(0, 0, 0, 0);
    
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Lấy dữ liệu streak của user
 */
export async function getStreakData(userId: string): Promise<StreakData> {
    try {
        const studentRef = doc(db, 'students', userId);
        const studentSnap = await getDoc(studentRef);

        if (!studentSnap.exists()) {
            throw new Error('Student not found');
        }

        const data = studentSnap.data();

        // Nếu chưa có streak data, khởi tạo
        if (!data.streak) {
            const initialData: StreakData = {
                currentStreak: 0,
                longestStreak: 0,
                lastActivityDate: '',
                streakHistory: {},
            };

            await updateDoc(studentRef, {
                streak: initialData,
            });

            return initialData;
        }

        return data.streak as StreakData;
    } catch (error) {
        console.error('Error getting streak data:', error);
        throw error;
    }
}

/**
 * Cập nhật streak khi user hoàn thành activity
 */
export async function updateStreak(userId: string): Promise<StreakData> {
    try {
        const today = getTodayDate();
        const studentRef = doc(db, 'students', userId);
        const currentData = await getStreakData(userId);

        // Nếu đã hoàn thành hôm nay rồi thì không cần update
        if (currentData.streakHistory[today]) {
            console.log('Already updated streak today');
            return currentData;
        }

        let newCurrentStreak = currentData.currentStreak;
        const lastDate = currentData.lastActivityDate;

        if (!lastDate) {
            // Lần đầu tiên
            newCurrentStreak = 1;
        } else {
            const daysDiff = getDaysDifference(lastDate, today);

            if (daysDiff === 1) {
                // Ngày liên tiếp
                newCurrentStreak = currentData.currentStreak + 1;
            } else if (daysDiff === 0) {
                // Cùng ngày (không nên xảy ra vì đã check ở trên)
                newCurrentStreak = currentData.currentStreak;
            } else {
                // Đã bỏ lỡ, reset streak
                newCurrentStreak = 1;
            }
        }

        const newLongestStreak = Math.max(newCurrentStreak, currentData.longestStreak);

        const updatedData: StreakData = {
            currentStreak: newCurrentStreak,
            longestStreak: newLongestStreak,
            lastActivityDate: today,
            streakHistory: {
                ...currentData.streakHistory,
                [today]: true,
            },
        };

        await updateDoc(studentRef, {
            streak: updatedData,
        });

        console.log('Streak updated:', updatedData);
        return updatedData;
    } catch (error) {
        console.error('Error updating streak:', error);
        throw error;
    }
}

/**
 * Lấy dữ liệu streak cho 9 ngày gần nhất (để hiển thị trong modal)
 */
/**
 * Lấy dữ liệu streak cho 9 ngày gần nhất (để hiển thị trong modal)
 */
export function getWeekStreakData(streakData: StreakData): {
    days: string[];
    completed: boolean[];
    currentDayIndex: number;
} {
    const today = new Date();
    const days: string[] = [];
    const completed: boolean[] = [];
    let currentDayIndex = -1;

    // Lấy 9 ngày: 4 ngày trước, hôm nay, 4 ngày sau
    for (let i = -4; i <= 4; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        days.push(dateStr);
        completed.push(streakData.streakHistory[dateStr] || false);

        if (i === 0) {
            currentDayIndex = days.length - 1;
        }
    }

    return { days, completed, currentDayIndex };
}

/**
 * Lấy tên ngày trong tuần (F, S, S, M, T, W, T, F, S)
 */
export function getDayLabels(dates: string[]): string[] {
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return dates.map(dateStr => {
        const date = new Date(dateStr);
        return dayNames[date.getDay()];
    });
}
