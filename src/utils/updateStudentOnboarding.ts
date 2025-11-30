import { db } from '@/lib/firebaseConfig';
import { doc, updateDoc } from 'firebase/firestore';

export interface OnboardingUserInfo {
    name: string;
    gender: 'nam' | 'nữ' | 'khác';
    age: number;
    interests: string[];
    learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
}

/**
 * Cập nhật thông tin onboarding của student
 */
export async function updateStudentOnboarding(
    userId: string,
    userInfo: OnboardingUserInfo
): Promise<void> {
    try {
        if (!userId) {
            throw new Error('userId is required');
        }

        const studentRef = doc(db, 'students', userId);

        await updateDoc(studentRef, {
            name: userInfo.name,
            gender: userInfo.gender,
            age: userInfo.age,
            interests: userInfo.interests,
            learningStyle: userInfo.learningStyle,
            onboarding_completed: true,
            onboarding_completed_at: new Date().toISOString(),
        });

        console.log('✅ Student onboarding updated successfully:', userId);
    } catch (error) {
        console.error('❌ Error updating student onboarding:', error);
        throw error;
    }
}
