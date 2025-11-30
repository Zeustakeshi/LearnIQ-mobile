import { db } from '@/lib/firebaseConfig';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

export interface CourseLesson {
    id: string;
    name: string;
    type: 'lesson' | 'test';
    lesson_index: number;
    duration: number;
    description: string;
    question_count: number;
    cups_reward: number;
    video_url: string;
    // Progress info
    is_active: boolean;
    is_completed: boolean;
    reward_earned: number;
}

export interface CourseDetailInfo {
    id: string;
    name: string;
    short_code: string;
    thumbnail: string;
    owner_id: string;
    total_lessons: number;
    total_cups: number;
    created_at: string;
    updated_at: string;
}

export interface CourseProgress {
    progress: number;
    total_units: number;
    member_cups: number;
    total_cups: number;
    completion_percentage: number;
    current_lesson_id: string;
}

export interface CourseDetailData {
    course: CourseDetailInfo;
    lessons: CourseLesson[];
    progress: CourseProgress;
    teacher?: {
        id: string;
        name: string;
        avatar: string;
    };
    memberCount: number;
}

/**
 * Lấy thông tin chi tiết khóa học
 * @param courseId - ID của khóa học
 * @param userId - ID của user (để lấy progress)
 * @returns Promise<CourseDetailData | null>
 */
export async function getCourseDetail(
    courseId: string,
    userId: string
): Promise<CourseDetailData | null> {
    try {
        if (!courseId || !userId) {
            return null;
        }

        // 1. Lấy thông tin khóa học
        const courseRef = doc(db, 'courses', courseId);
        const courseSnap = await getDoc(courseRef);

        if (!courseSnap.exists()) {
            console.error('Course not found:', courseId);
            return null;
        }

        const courseData = courseSnap.data() as CourseDetailInfo;

        // 2. Lấy thông tin progress của user
        const memberId = `${userId}_${courseId}`;
        const memberRef = doc(db, 'course_members', memberId);
        const memberSnap = await getDoc(memberRef);

        if (!memberSnap.exists()) {
            console.error('User not enrolled in course:', courseId);
            return null;
        }

        const progressData = memberSnap.data() as CourseProgress;

        // 3. Lấy danh sách lessons
        const lessonsRef = collection(db, 'lessons');
        const lessonsQuery = query(
            lessonsRef,
            where('course_id', '==', courseId)
        );
        const lessonsSnapshot = await getDocs(lessonsQuery);

        // 4. Lấy progress của từng lesson
        const lessons: CourseLesson[] = [];

        for (const lessonDoc of lessonsSnapshot.docs) {
            const lessonData = lessonDoc.data();

            // Lấy lesson progress
            const progressId = `${userId}_${lessonData.id}`;
            const lessonProgressRef = doc(db, 'lesson_progress', progressId);
            const lessonProgressSnap = await getDoc(lessonProgressRef);

            let is_active = false;
            let is_completed = false;
            let reward_earned = 0;

            if (lessonProgressSnap.exists()) {
                const progressInfo = lessonProgressSnap.data();
                is_active = progressInfo.is_active || false;
                is_completed = progressInfo.is_completed || false;
                reward_earned = progressInfo.reward_earned || 0;
            }

            lessons.push({
                id: lessonData.id,
                name: lessonData.name,
                type: lessonData.type,
                lesson_index: lessonData.lesson_index,
                duration: lessonData.duration,
                description: lessonData.description,
                question_count: lessonData.question_count,
                cups_reward: lessonData.cups_reward,
                video_url: lessonData.video_url,
                is_active,
                is_completed,
                reward_earned,
            });
        }

        // Sắp xếp lessons theo lesson_index sau khi lấy về
        lessons.sort((a, b) => a.lesson_index - b.lesson_index);

        // 5. Lấy thông tin teacher (optional)
        let teacher = undefined;
        if (courseData.owner_id) {
            const teacherRef = doc(db, 'teachers', courseData.owner_id);
            const teacherSnap = await getDoc(teacherRef);

            if (teacherSnap.exists()) {
                const teacherData = teacherSnap.data();
                teacher = {
                    id: teacherData.id,
                    name: teacherData.name,
                    avatar: teacherData.avatar,
                };
            }
        }

        // 6. Đếm số lượng members
        const membersRef = collection(db, 'course_members');
        const membersQuery = query(membersRef, where('course_id', '==', courseId));
        const membersSnapshot = await getDocs(membersQuery);
        const memberCount = membersSnapshot.size;

        return {
            course: courseData,
            lessons,
            progress: progressData,
            teacher,
            memberCount,
        };
    } catch (error) {
        console.error('Error getting course detail:', error);
        return null;
    }
}

/**
 * Đếm số lessons đã hoàn thành
 * @param lessons - Danh sách lessons
 * @returns number
 */
export function countCompletedLessons(lessons: CourseLesson[]): number {
    return lessons.filter(lesson => lesson.is_completed).length;
}
