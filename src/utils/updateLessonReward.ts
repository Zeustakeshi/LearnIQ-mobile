import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, increment, updateDoc } from 'firebase/firestore';

/**
 * Cập nhật reward khi trả lời đúng câu hỏi
 * @param userId - ID của user
 * @param lessonId - ID của bài học
 * @param courseId - ID của khóa học
 * @param points - Số điểm của câu hỏi
 * @returns Promise<boolean> - true nếu cập nhật thành công
 */
export async function updateLessonReward(
    userId: string,
    lessonId: string,
    courseId: string,
    points: number
): Promise<boolean> {
    try {
        // 1. Cập nhật lesson_progress
        const progressId = `${userId}_${lessonId}`;
        const progressRef = doc(db, 'lesson_progress', progressId);
        const progressSnap = await getDoc(progressRef);

        if (!progressSnap.exists()) {
            console.error('Lesson progress not found');
            return false;
        }

        const progressData = progressSnap.data();
        const currentReward = progressData.reward_earned || 0;
        const maxReward = 30; // 3 cups * 10 points per cup (có thể lấy từ lesson data)

        // Chỉ cộng điểm nếu chưa đạt max
        if (currentReward < maxReward) {
            const newReward = Math.min(currentReward + points, maxReward);

            await updateDoc(progressRef, {
                reward_earned: newReward,
                questions_answered: increment(1),
                correct_answers: increment(1),
            });

            // 2. Cập nhật course_members (tổng cups của user trong khóa học)
            const memberId = `${userId}_${courseId}`;
            const memberRef = doc(db, 'course_members', memberId);
            const memberSnap = await getDoc(memberRef);

            if (memberSnap.exists()) {
                await updateDoc(memberRef, {
                    member_cups: increment(points),
                });
            }

            // 3. Cập nhật student (tổng cups của user)
            try {
                const studentRef = doc(db, 'students', userId);
                await updateDoc(studentRef, {
                    total_cups: increment(points),
                });
                console.log(`✅ Updated total_cups for user ${userId}: +${points}`);
            } catch (studentError) {
                console.error('❌ Error updating student total_cups:', studentError);
                // Không throw error để không ảnh hưởng đến các cập nhật khác
            }

            return true;
        }

        return false;
    } catch (error) {
        console.error('Error updating lesson reward:', error);
        return false;
    }
}

/**
 * Cập nhật số câu hỏi đã trả lời (kể cả sai)
 * @param userId - ID của user
 * @param lessonId - ID của bài học
 * @param count - Số câu hỏi đã trả lời (mặc định là 1)
 */
export async function updateQuestionAttempt(
    userId: string,
    lessonId: string,
    count: number = 1
): Promise<void> {
    try {
        const progressId = `${userId}_${lessonId}`;
        const progressRef = doc(db, 'lesson_progress', progressId);

        await updateDoc(progressRef, {
            questions_answered: increment(count),
        });
    } catch (error) {
        console.error('Error updating question attempt:', error);
    }
}
