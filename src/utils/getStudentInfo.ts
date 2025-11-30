import { db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

export interface StudentInfo {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    gender?: 'nam' | 'nữ' | 'khác';
    age?: number;
    interests?: string[];
    learningStyle?: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
    total_cups?: number;
    completed_courses?: number;
    onboarding_completed?: boolean;
}

/**
 * Lấy thông tin chi tiết của student từ Firebase
 */
export async function getStudentInfo(userId: string): Promise<StudentInfo | null> {
    try {
        if (!userId) {
            throw new Error('userId is required');
        }

        const studentRef = doc(db, 'students', userId);
        const studentSnap = await getDoc(studentRef);

        if (!studentSnap.exists()) {
            console.log('Student not found:', userId);
            return null;
        }

        const data = studentSnap.data();
        return {
            id: data.id,
            name: data.name,
            email: data.email,
            avatar: data.avatar,
            gender: data.gender,
            age: data.age,
            interests: data.interests,
            learningStyle: data.learningStyle,
            total_cups: data.total_cups,
            completed_courses: data.completed_courses,
            onboarding_completed: data.onboarding_completed,
        };
    } catch (error) {
        console.error('Error getting student info:', error);
        throw error;
    }
}
