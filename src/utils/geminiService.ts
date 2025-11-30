import { GEMINI_CONFIG, STUDY_PLAN_PROMPT } from '@/config/geminiPrompts';
import { db } from '@/lib/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';

export interface StudySession {
    date: string;
    startTime: string;
    endTime: string;
    lessonId: string;
    courseName: string;
    lessonName: string;
    description: string;
}

export interface StudyPlanResponse {
    plan: StudySession[];
}

export const generateStudyPlan = async (
    availableTime: Record<string, string[]>,
    preferredDuration: number,
    userId: string,
    startDate?: string
): Promise<StudyPlanResponse> => {
    try {
        if (!userId) {
            throw new Error('User ID is required to generate study plan');
        }

        // 1. Lấy danh sách khóa học mà user đã tham gia
        const courseMembersRef = collection(db, 'course_members');
        const { query, where, getDocs: getDocsFirestore } = await import('firebase/firestore');
        const q = query(courseMembersRef, where('student_id', '==', userId));
        const courseMembersSnapshot = await getDocsFirestore(q);

        if (courseMembersSnapshot.empty) {
            throw new Error('Bạn chưa tham gia khóa học nào. Vui lòng tham gia khóa học trước khi tạo lịch học.');
        }

        // 2. Lấy course IDs của user
        const userCourseIds = courseMembersSnapshot.docs.map(doc => doc.data().course_id);

        // 3. Lấy thông tin chi tiết các khóa học
        const { doc: docRef, getDoc } = await import('firebase/firestore');
        const courses = [];
        for (const courseId of userCourseIds) {
            const courseDocRef = docRef(db, 'courses', courseId);
            const courseSnap = await getDoc(courseDocRef);
            if (courseSnap.exists()) {
                courses.push({
                    id: courseSnap.data().id,
                    name: courseSnap.data().name,
                });
            }
        }

        // 4. Lấy tất cả lessons thuộc các khóa học của user
        const lessonsSnapshot = await getDocs(collection(db, 'lessons'));
        const lessons = lessonsSnapshot.docs
            .map(doc => ({
                id: doc.data().id,
                name: doc.data().name,
                course_id: doc.data().course_id,
                duration: doc.data().duration,
                lesson_index: doc.data().lesson_index,
            }))
            .filter(lesson => userCourseIds.includes(lesson.course_id)); // Chỉ lấy lessons của user

        // 5. Prepare context
        const coursesContext = courses.map(c => ({
            id: c.id,
            name: c.name,
            lessons: lessons
                .filter(l => l.course_id === c.id)
                .map(l => ({
                    id: l.id,
                    name: l.name,
                    duration: l.duration,
                    index: l.lesson_index
                }))
                .sort((a, b) => a.index - b.index)
        })).filter(c => c.lessons.length > 0); // Chỉ lấy courses có lessons

        if (coursesContext.length === 0) {
            throw new Error('Không tìm thấy bài học nào trong các khóa học của bạn.');
        }

        const prompt = STUDY_PLAN_PROMPT.createPrompt(
            availableTime,
            preferredDuration,
            startDate || new Date().toISOString().split('T')[0],
            coursesContext
        );

        console.log('Sending request to Gemini...');

        const response = await fetch(GEMINI_CONFIG.getApiUrl(), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [{ text: prompt }],
                    },
                ],
                generationConfig: STUDY_PLAN_PROMPT.config,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Gemini API Error:', errorText);
            throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        console.log('AI Response:', aiText);

        if (!aiText) {
            throw new Error('Empty response from AI');
        }

        try {
            // Parse JSON directly since we requested JSON mime type
            const result = JSON.parse(aiText);

            // Validate structure
            if (!result.plan || !Array.isArray(result.plan)) {
                throw new Error('Invalid plan structure: missing "plan" array');
            }

            return result;
        } catch (parseError) {
            console.error('JSON Parse Error:', parseError);
            console.error('Raw AI Text:', aiText);

            // Fallback: Try to find JSON if direct parse fails (though mime type should prevent this)
            const jsonMatch = aiText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const result = JSON.parse(jsonMatch[0]);
                if (result.plan && Array.isArray(result.plan)) {
                    return result;
                }
            }

            throw new Error('Failed to parse AI response as JSON');
        }
    } catch (error) {
        console.error('Error in generateStudyPlan:', error);
        throw error;
    }
};
