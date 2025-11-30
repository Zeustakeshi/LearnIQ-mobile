import { db } from '@/lib/firebaseConfig';
import { StudySession } from '@/utils/geminiService';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const saveStudyPlan = async (userId: string, plan: StudySession[]) => {
    try {
        const userPlanRef = doc(db, 'study_plans', userId);
        await setDoc(userPlanRef, {
            userId,
            plan,
            updatedAt: new Date().toISOString(),
        });
        return true;
    } catch (error) {
        console.error('Error saving study plan:', error);
        throw error;
    }
};

export const getStudyPlan = async (userId: string): Promise<StudySession[] | null> => {
    try {
        const userPlanRef = doc(db, 'study_plans', userId);
        const docSnap = await getDoc(userPlanRef);

        if (docSnap.exists()) {
            return docSnap.data().plan as StudySession[];
        } else {
            return null;
        }
    } catch (error) {
        console.error('Error getting study plan:', error);
        throw error;
    }
};
