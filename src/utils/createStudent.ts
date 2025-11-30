import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface CreateStudentParams {
    userId: string;
    email: string;
    name?: string;
    avatar?: string;
}

/**
 * Tạo hoặc cập nhật student document trên Firebase
 * @param params - Thông tin student từ Clerk
 * @returns Promise<void>
 */
export async function createStudent(params: CreateStudentParams): Promise<void> {
    const { userId, email, name, avatar } = params;

    try {
        // Validate required fields
        if (!userId) {
            throw new Error('userId is required');
        }

        if (!email) {
            throw new Error('email is required');
        }

        // Kiểm tra xem student đã tồn tại chưa
        const studentRef = doc(db, 'students', userId);
        const studentSnap = await getDoc(studentRef);

        if (studentSnap.exists()) {
            console.log('Student already exists:', userId);
            return;
        }

        // Tạo tên mặc định từ email
        const defaultName = email.includes('@') ? email.split('@')[0] : email;
        const displayName = name || defaultName;

        // Tạo student document mới
        const studentData = {
            id: userId,
            name: displayName,
            avatar: avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`,
            email: email,
            total_cups: 0,
            completed_courses: 0,
            created_at: new Date().toISOString(),
        };

        await setDoc(studentRef, studentData);
        console.log('Student created successfully:', userId);
    } catch (error) {
        console.error('Error creating student:', error);
        throw error;
    }
}

/**
 * Lấy thời gian hiện tại theo định dạng ISO
 */
export function getCurrentTime(): string {
    return new Date().toISOString();
}
