import { db } from '@/lib/firebaseConfig';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

export interface UserCourse {
    id: string;
    name: string;
    thumbnail: string;
    progress: number;
    totalUnits: number;
    memberCups: number;
    totalCups: number;
    completionPercentage: number;
    currentLessonId: string;
    lastAccessedAt: string;
}

/**
 * Lấy danh sách khóa học mà user đang tham gia
 * @param userId - ID của student (Clerk user ID)
 * @returns Promise<UserCourse[]> - Danh sách khóa học
 */
export async function getUserCourses(userId: string): Promise<UserCourse[]> {
    try {
        if (!userId) {
            return [];
        }

        // Query course_members collection để lấy các khóa học của user
        const courseMembersRef = collection(db, 'course_members');
        const q = query(courseMembersRef, where('student_id', '==', userId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return [];
        }

        // Lấy thông tin chi tiết của từng khóa học
        const courses: UserCourse[] = [];

        for (const memberDoc of querySnapshot.docs) {
            const memberData = memberDoc.data();

            // Lấy thông tin course từ courses collection
            const courseRef = doc(db, 'courses', memberData.course_id);
            const courseSnap = await getDoc(courseRef);

            if (courseSnap.exists()) {
                const courseData = courseSnap.data();

                courses.push({
                    id: courseData.id,
                    name: courseData.name,
                    thumbnail: courseData.thumbnail,
                    progress: memberData.progress || 0,
                    totalUnits: memberData.total_units || courseData.total_lessons || 0,
                    memberCups: memberData.member_cups || 0,
                    totalCups: memberData.total_cups || courseData.total_cups || 0,
                    completionPercentage: memberData.completion_percentage || 0,
                    currentLessonId: memberData.current_lesson_id,
                    lastAccessedAt: memberData.last_accessed_at,
                });
            }
        }

        // Sắp xếp theo thời gian truy cập gần nhất
        courses.sort((a, b) =>
            new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime()
        );

        return courses;
    } catch (error) {
        console.error('Error getting user courses:', error);
        return [];
    }
}
