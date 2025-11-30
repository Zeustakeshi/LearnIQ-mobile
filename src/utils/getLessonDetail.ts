import { db } from '@/lib/firebaseConfig';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

export interface LessonQuestion {
    id: string;
    trigger_time: number;
    question: string;
    question_type: string;
    duration: number;
    points: number;
    answers: LessonAnswer[];
}

export interface LessonAnswer {
    id: string;
    content: string;
    is_correct: boolean;
    order_index: number;
}

export interface LessonComment {
    id: string;
    student_id: string;
    student_name: string;
    student_avatar: string;
    comment: string;
    likes_count: number;
    created_at: string;
    updated_at: string;
}

export interface LessonProgress {
    is_active: boolean;
    is_completed: boolean;
    reward_earned: number;
    current_time: number;
    total_watch_time: number;
    questions_answered: number;
    correct_answers: number;
    last_played_at: string;
}

export interface LessonDetailData {
    id: string;
    name: string;
    type: 'lesson' | 'test';
    video_url: string;
    duration: number;
    lesson_index: number;
    description: string;
    question_count: number;
    cups_reward: number;
    course_id: string;
    questions: LessonQuestion[];
    comments?: LessonComment[]; // Optional để lazy load
    progress: LessonProgress;
    // Navigation info
    previousLessonId: string | null;
    nextLessonId: string | null;
}

/**
 * Lấy thông tin chi tiết bài học
 * @param lessonId - ID của bài học
 * @param userId - ID của user (để lấy progress)
 * @returns Promise<LessonDetailData | null>
 */
export async function getLessonDetail(
    lessonId: string,
    userId: string
): Promise<LessonDetailData | null> {
    try {
        if (!lessonId || !userId) {
            return null;
        }

        // 1. Lấy thông tin bài học
        const lessonRef = doc(db, 'lessons', lessonId);
        const lessonSnap = await getDoc(lessonRef);

        if (!lessonSnap.exists()) {
            console.error('Lesson not found:', lessonId);
            return null;
        }

        const lessonData = lessonSnap.data();

        // 2. Lấy progress của bài học
        const progressId = `${userId}_${lessonId}`;
        const progressRef = doc(db, 'lesson_progress', progressId);
        const progressSnap = await getDoc(progressRef);

        let progress: LessonProgress = {
            is_active: false,
            is_completed: false,
            reward_earned: 0,
            current_time: 0,
            total_watch_time: 0,
            questions_answered: 0,
            correct_answers: 0,
            last_played_at: new Date().toISOString(),
        };

        if (progressSnap.exists()) {
            const progressData = progressSnap.data();
            progress = {
                is_active: progressData.is_active || false,
                is_completed: progressData.is_completed || false,
                reward_earned: progressData.reward_earned || 0,
                current_time: progressData.current_time || 0,
                total_watch_time: progressData.total_watch_time || 0,
                questions_answered: progressData.questions_answered || 0,
                correct_answers: progressData.correct_answers || 0,
                last_played_at: progressData.last_played_at || new Date().toISOString(),
            };
        }

        // 3. Lấy danh sách câu hỏi (không dùng orderBy để tránh cần composite index)
        const questionsRef = collection(db, 'lesson_questions');
        const questionsQuery = query(
            questionsRef,
            where('lesson_id', '==', lessonId)
        );
        const questionsSnapshot = await getDocs(questionsQuery);

        const questions: LessonQuestion[] = [];

        for (const questionDoc of questionsSnapshot.docs) {
            const questionData = questionDoc.data();

            // Lấy các câu trả lời cho câu hỏi này (không dùng orderBy)
            const answersRef = collection(db, 'lesson_answers');
            const answersQuery = query(
                answersRef,
                where('question_id', '==', questionData.id)
            );
            const answersSnapshot = await getDocs(answersQuery);

            const answers: LessonAnswer[] = answersSnapshot.docs.map(answerDoc => {
                const answerData = answerDoc.data();
                return {
                    id: answerData.id,
                    content: answerData.content,
                    is_correct: answerData.is_correct,
                    order_index: answerData.order_index,
                };
            });

            // Sort answers by order_index in memory
            answers.sort((a, b) => a.order_index - b.order_index);

            questions.push({
                id: questionData.id,
                trigger_time: questionData.trigger_time,
                question: questionData.question,
                question_type: questionData.question_type,
                duration: questionData.duration,
                points: questionData.points,
                answers,
            });
        }

        // Sort questions by trigger_time in memory
        questions.sort((a, b) => a.trigger_time - b.trigger_time);

        // 4. Tìm bài học trước và sau (không dùng orderBy)
        // Comments sẽ được load riêng khi cần (lazy loading)
        const allLessonsRef = collection(db, 'lessons');
        const allLessonsQuery = query(
            allLessonsRef,
            where('course_id', '==', lessonData.course_id)
        );
        const allLessonsSnapshot = await getDocs(allLessonsQuery);

        const allLessons = allLessonsSnapshot.docs.map(doc => ({
            id: doc.data().id,
            lesson_index: doc.data().lesson_index,
        }));

        // Sort lessons by lesson_index in memory
        allLessons.sort((a, b) => a.lesson_index - b.lesson_index);

        const currentIndex = allLessons.findIndex(l => l.id === lessonId);
        const previousLessonId = currentIndex > 0 ? allLessons[currentIndex - 1].id : null;
        const nextLessonId = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1].id : null;

        return {
            id: lessonData.id,
            name: lessonData.name,
            type: lessonData.type,
            video_url: lessonData.video_url,
            duration: lessonData.duration,
            lesson_index: lessonData.lesson_index,
            description: lessonData.description,
            question_count: lessonData.question_count,
            cups_reward: lessonData.cups_reward,
            course_id: lessonData.course_id,
            questions,
            comments: [], // Không load comments ban đầu, sẽ lazy load khi cần
            progress,
            previousLessonId,
            nextLessonId,
        };
    } catch (error) {
        console.error('Error getting lesson detail:', error);
        return null;
    }
}
