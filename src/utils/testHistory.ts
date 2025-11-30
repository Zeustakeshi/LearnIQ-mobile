import { db } from '@/lib/firebaseConfig';
import {
    collection,
    doc,
    getDoc,
    getDocs, query,
    setDoc,
    updateDoc,
    where
} from 'firebase/firestore';

// Types
export interface TestAnswer {
    question_id: string;
    answer_id: string;
    is_correct: boolean;
    points_earned: number;
}

export interface TestAttempt {
    id: string;
    student_id: string;
    lesson_id: string;
    course_id: string;
    test_name: string;
    total_questions: number;
    score: number;
    total_points: number;
    max_points: number;
    percentage: number;
    time_limit: number;
    time_spent: number;
    answers: TestAnswer[];
    status: 'completed' | 'timeout' | 'abandoned';
    started_at: string;
    completed_at: string;
    created_at: string;
}

export interface TestStatistics {
    id: string;
    student_id: string;
    lesson_id: string;
    course_id: string;
    total_attempts: number;
    best_score: number;
    best_percentage: number;
    best_attempt_id: string;
    latest_score: number;
    latest_percentage: number;
    latest_attempt_id: string;
    average_score: number;
    average_percentage: number;
    first_attempt_at: string;
    last_attempt_at: string;
    updated_at: string;
}

/**
 * Lưu một lần làm bài test
 */
export async function saveTestAttempt(
    studentId: string,
    lessonId: string,
    courseId: string,
    testData: {
        test_name: string;
        total_questions: number;
        score: number;
        total_points: number;
        max_points: number;
        time_limit: number;
        time_spent: number;
        answers: TestAnswer[];
        status: 'completed' | 'timeout' | 'abandoned';
        started_at: string;
    }
): Promise<string> {
    try {
        const attemptId = `${studentId}_${lessonId}_${Date.now()}`;
        const now = new Date().toISOString();

        const attemptData: TestAttempt = {
            id: attemptId,
            student_id: studentId,
            lesson_id: lessonId,
            course_id: courseId,
            test_name: testData.test_name,
            total_questions: testData.total_questions,
            score: testData.score,
            total_points: testData.total_points,
            max_points: testData.max_points,
            percentage: Math.round((testData.score / testData.total_questions) * 100),
            time_limit: testData.time_limit,
            time_spent: testData.time_spent,
            answers: testData.answers,
            status: testData.status,
            started_at: testData.started_at,
            completed_at: now,
            created_at: now,
        };

        await setDoc(doc(db, 'test_attempts', attemptId), attemptData);

        // Cập nhật statistics
        await updateTestStatistics(studentId, lessonId, courseId, attemptData);

        return attemptId;
    } catch (error) {
        console.error('Error saving test attempt:', error);
        throw error;
    }
}

/**
 * Cập nhật thống kê test
 */
async function updateTestStatistics(
    studentId: string,
    lessonId: string,
    courseId: string,
    attempt: TestAttempt
): Promise<void> {
    try {
        const statsId = `${studentId}_${lessonId}`;
        const statsRef = doc(db, 'test_statistics', statsId);
        const statsSnap = await getDoc(statsRef);

        if (!statsSnap.exists()) {
            // Tạo mới statistics
            const newStats: TestStatistics = {
                id: statsId,
                student_id: studentId,
                lesson_id: lessonId,
                course_id: courseId,
                total_attempts: 1,
                best_score: attempt.score,
                best_percentage: attempt.percentage,
                best_attempt_id: attempt.id,
                latest_score: attempt.score,
                latest_percentage: attempt.percentage,
                latest_attempt_id: attempt.id,
                average_score: attempt.score,
                average_percentage: attempt.percentage,
                first_attempt_at: attempt.created_at,
                last_attempt_at: attempt.created_at,
                updated_at: attempt.created_at,
            };
            await setDoc(statsRef, newStats);
        } else {
            // Cập nhật statistics
            const currentStats = statsSnap.data() as TestStatistics;
            const newTotalAttempts = currentStats.total_attempts + 1;
            const newAverageScore =
                (currentStats.average_score * currentStats.total_attempts + attempt.score) /
                newTotalAttempts;
            const newAveragePercentage =
                (currentStats.average_percentage * currentStats.total_attempts + attempt.percentage) /
                newTotalAttempts;

            const updates: Partial<TestStatistics> = {
                total_attempts: newTotalAttempts,
                latest_score: attempt.score,
                latest_percentage: attempt.percentage,
                latest_attempt_id: attempt.id,
                average_score: Math.round(newAverageScore * 10) / 10,
                average_percentage: Math.round(newAveragePercentage * 10) / 10,
                last_attempt_at: attempt.created_at,
                updated_at: attempt.created_at,
            };

            // Cập nhật best score nếu tốt hơn
            if (attempt.score > currentStats.best_score) {
                updates.best_score = attempt.score;
                updates.best_percentage = attempt.percentage;
                updates.best_attempt_id = attempt.id;
            }

            await updateDoc(statsRef, updates);
        }
    } catch (error) {
        console.error('Error updating test statistics:', error);
        throw error;
    }
}

/**
 * Lấy tất cả lần làm bài của một học sinh cho một bài test
 */
export async function getTestAttempts(
    studentId: string,
    lessonId: string
): Promise<TestAttempt[]> {
    try {
        const attemptsRef = collection(db, 'test_attempts');

        // Query without orderBy to avoid composite index requirement
        // We'll sort in memory instead
        const q = query(
            attemptsRef,
            where('student_id', '==', studentId),
            where('lesson_id', '==', lessonId)
        );

        const snapshot = await getDocs(q);
        const attempts = snapshot.docs.map((doc) => doc.data() as TestAttempt);

        // Sort by created_at in memory
        return attempts.sort((a, b) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
    } catch (error) {
        console.error('Error getting test attempts:', error);
        return [];
    }
}

/**
 * Lấy chi tiết một lần làm bài
 */
export async function getTestAttemptById(attemptId: string): Promise<TestAttempt | null> {
    try {
        const attemptRef = doc(db, 'test_attempts', attemptId);
        const attemptSnap = await getDoc(attemptRef);

        if (!attemptSnap.exists()) {
            return null;
        }

        return attemptSnap.data() as TestAttempt;
    } catch (error) {
        console.error('Error getting test attempt:', error);
        return null;
    }
}

/**
 * Lấy thống kê test của một học sinh
 */
export async function getTestStatistics(
    studentId: string,
    lessonId: string
): Promise<TestStatistics | null> {
    try {
        const statsId = `${studentId}_${lessonId}`;
        const statsRef = doc(db, 'test_statistics', statsId);
        const statsSnap = await getDoc(statsRef);

        if (!statsSnap.exists()) {
            return null;
        }

        return statsSnap.data() as TestStatistics;
    } catch (error) {
        console.error('Error getting test statistics:', error);
        return null;
    }
}

/**
 * Lấy tất cả lịch sử test của một học sinh
 */
export async function getAllTestAttempts(studentId: string): Promise<TestAttempt[]> {
    try {
        const attemptsRef = collection(db, 'test_attempts');
        const q = query(
            attemptsRef,
            where('student_id', '==', studentId)
        );

        const snapshot = await getDocs(q);
        const attempts = snapshot.docs.map((doc) => doc.data() as TestAttempt);

        // Sort by created_at in memory
        return attempts.sort((a, b) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
    } catch (error) {
        console.error('Error getting all test attempts:', error);
        return [];
    }
}

/**
 * Lấy lịch sử test của một khóa học
 */
export async function getCourseTestAttempts(
    studentId: string,
    courseId: string
): Promise<TestAttempt[]> {
    try {
        const attemptsRef = collection(db, 'test_attempts');
        const q = query(
            attemptsRef,
            where('student_id', '==', studentId),
            where('course_id', '==', courseId)
        );

        const snapshot = await getDocs(q);
        const attempts = snapshot.docs.map((doc) => doc.data() as TestAttempt);

        // Sort by created_at in memory
        return attempts.sort((a, b) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
    } catch (error) {
        console.error('Error getting course test attempts:', error);
        return [];
    }
}

/**
 * Lấy attempt tốt nhất
 */
export async function getBestAttempt(
    studentId: string,
    lessonId: string
): Promise<TestAttempt | null> {
    try {
        const attemptsRef = collection(db, 'test_attempts');
        const q = query(
            attemptsRef,
            where('student_id', '==', studentId),
            where('lesson_id', '==', lessonId)
        );

        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return null;
        }

        const attempts = snapshot.docs.map((doc) => doc.data() as TestAttempt);

        // Sort by score in memory and get the best one
        attempts.sort((a, b) => b.score - a.score);
        return attempts[0];
    } catch (error) {
        console.error('Error getting best attempt:', error);
        return null;
    }
}

/**
 * Format thời gian từ giây sang MM:SS
 */
export function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format ngày giờ
 */
export function formatDateTime(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/**
 * Tính grade dựa trên phần trăm
 */
export function getGrade(percentage: number): {
    grade: string;
    color: string;
    label: string;
} {
    if (percentage >= 90) {
        return { grade: 'A', color: '#10B981', label: 'Xuất sắc' };
    } else if (percentage >= 80) {
        return { grade: 'B', color: '#3B82F6', label: 'Giỏi' };
    } else if (percentage >= 70) {
        return { grade: 'C', color: '#F59E0B', label: 'Khá' };
    } else if (percentage >= 60) {
        return { grade: 'D', color: '#F97316', label: 'Trung bình' };
    } else {
        return { grade: 'F', color: '#EF4444', label: 'Yếu' };
    }
}
