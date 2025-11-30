import { db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Kiểm tra xem student đã tồn tại trong Firebase chưa
 * @param userId - Clerk user ID
 * @returns Promise<boolean> - true nếu student đã tồn tại
 */
export async function checkStudentExists(userId: string): Promise<boolean> {
    try {
        if (!userId) {
            return false;
        }

        const studentRef = doc(db, 'students', userId);
        const studentSnap = await getDoc(studentRef);

        return studentSnap.exists();
    } catch (error) {
        console.error('Error checking student existence:', error);
        return false; // Nếu có lỗi, coi như chưa tồn tại
    }
}
