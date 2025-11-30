import { db } from '@/lib/firebaseConfig';
import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';

interface CourseInfo {
    id: string;
    name: string;
    short_code: string;
    thumbnail: string;
    total_lessons: number;
    total_cups: number;
}

interface JoinCourseResult {
    success: boolean;
    message: string;
    course?: CourseInfo;
}

/**
 * Kiểm tra khóa học có tồn tại theo short_code
 * @param shortCode - Mã khóa học (ví dụ: JS101)
 * @returns Promise<CourseInfo | null>
 */
export async function findCourseByShortCode(shortCode: string): Promise<CourseInfo | null> {
    try {
        if (!shortCode || shortCode.trim() === '') {
            return null;
        }

        const coursesRef = collection(db, 'courses');
        const q = query(coursesRef, where('short_code', '==', shortCode.toUpperCase().trim()));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return null;
        }

        const courseDoc = querySnapshot.docs[0];
        const courseData = courseDoc.data();

        return {
            id: courseData.id,
            name: courseData.name,
            short_code: courseData.short_code,
            thumbnail: courseData.thumbnail,
            total_lessons: courseData.total_lessons,
            total_cups: courseData.total_cups,
        };
    } catch (error) {
        console.error('Error finding course:', error);
        return null;
    }
}

/**
 * Kiểm tra user đã tham gia khóa học chưa
 * @param userId - ID của student
 * @param courseId - ID của khóa học
 * @returns Promise<boolean>
 */
export async function isUserEnrolled(userId: string, courseId: string): Promise<boolean> {
    try {
        const memberId = `${userId}_${courseId}`;
        const memberRef = doc(db, 'course_members', memberId);
        const memberSnap = await getDoc(memberRef);

        return memberSnap.exists();
    } catch (error) {
        console.error('Error checking enrollment:', error);
        return false;
    }
}

/**
 * Tham gia khóa học
 * @param userId - ID của student
 * @param shortCode - Mã khóa học
 * @returns Promise<JoinCourseResult>
 */
export async function joinCourse(userId: string, shortCode: string): Promise<JoinCourseResult> {
    try {
        if (!userId) {
            return {
                success: false,
                message: 'Vui lòng đăng nhập để tham gia khóa học',
            };
        }

        if (!shortCode || shortCode.trim() === '') {
            return {
                success: false,
                message: 'Vui lòng nhập mã khóa học',
            };
        }

        // Tìm khóa học theo short_code
        const course = await findCourseByShortCode(shortCode);

        if (!course) {
            return {
                success: false,
                message: 'Không tìm thấy khóa học với mã này',
            };
        }

        // Kiểm tra user đã tham gia chưa
        const alreadyEnrolled = await isUserEnrolled(userId, course.id);

        if (alreadyEnrolled) {
            return {
                success: false,
                message: 'Bạn đã tham gia khóa học này rồi',
            };
        }

        // Lấy lesson đầu tiên của khóa học
        const lessonsRef = collection(db, 'lessons');
        const lessonsQuery = query(
            lessonsRef,
            where('course_id', '==', course.id)
        );
        const lessonsSnapshot = await getDocs(lessonsQuery);

        let firstLessonId = '';
        if (!lessonsSnapshot.empty) {
            // Sắp xếp theo lesson_index và lấy lesson đầu tiên
            const lessons = lessonsSnapshot.docs
                .map(doc => ({ id: doc.data().id, index: doc.data().lesson_index }))
                .sort((a, b) => a.index - b.index);
            firstLessonId = lessons[0]?.id || '';
        }

        // Tạo course_member
        const memberId = `${userId}_${course.id}`;
        const currentTime = new Date().toISOString();

        const memberData = {
            id: memberId,
            student_id: userId,
            course_id: course.id,
            progress: 0,
            total_units: course.total_lessons,
            total_cups: course.total_cups,
            member_cups: 0,
            current_lesson_id: firstLessonId,
            completion_percentage: 0,
            last_accessed_at: currentTime,
            enrolled_at: currentTime,
        };

        await setDoc(doc(db, 'course_members', memberId), memberData);

        // Tạo lesson_progress cho tất cả các lessons
        if (!lessonsSnapshot.empty) {
            for (const lessonDoc of lessonsSnapshot.docs) {
                const lessonData = lessonDoc.data();
                const progressId = `${userId}_${lessonData.id}`;

                const progressData = {
                    id: progressId,
                    student_id: userId,
                    lesson_id: lessonData.id,
                    course_id: course.id,
                    is_active: lessonData.id === firstLessonId,
                    is_completed: false,
                    reward_earned: 0,
                    current_time: 0,
                    total_watch_time: 0,
                    questions_answered: 0,
                    correct_answers: 0,
                    last_played_at: currentTime,
                    started_at: currentTime,
                    completed_at: null,
                };

                await setDoc(doc(db, 'lesson_progress', progressId), progressData);
            }
        }

        return {
            success: true,
            message: `Tham gia khóa học "${course.name}" thành công!`,
            course,
        };
    } catch (error) {
        console.error('Error joining course:', error);
        return {
            success: false,
            message: 'Có lỗi xảy ra khi tham gia khóa học',
        };
    }
}
