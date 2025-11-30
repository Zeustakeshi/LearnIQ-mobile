import { db } from '@/lib/firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

// Helper functions
const generateId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
const getCurrentTime = () => new Date().toISOString();

// Sample Data
export const sampleData = {
    teachers: [
        {
            id: 'teacher_123',
            name: 'Nguyễn Văn A',
            avatar: 'https://i.pravatar.cc/150?img=12',
            email: 'teacher_a@example.com',
            created_at: getCurrentTime(),
        },
    ],
    students: [
        {
            id: 'student_456',
            name: 'Trần Thị B',
            avatar: 'https://i.pravatar.cc/150?img=5',
            email: 'student_b@example.com',
            total_cups: 0,
            completed_courses: 0,
            created_at: getCurrentTime(),
        },
        {
            id: 'student_789',
            name: 'Lê Văn C',
            avatar: 'https://i.pravatar.cc/150?img=8',
            email: 'student_c@example.com',
            total_cups: 0,
            completed_courses: 0,
            created_at: getCurrentTime(),
        },
    ],
    courses: [
        {
            id: 'course_js101',
            name: 'JavaScript Cơ Bản',
            short_code: 'JS101',
            thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400',
            owner_id: 'teacher_123',
            total_lessons: 3,
            total_cups: 30,
            created_at: getCurrentTime(),
            updated_at: getCurrentTime(),
        },
    ],
    lessons: [
        {
            id: 'lesson_1',
            course_id: 'course_js101',
            name: 'Giới thiệu JavaScript',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: 600,
            lesson_index: 1,
            description: 'Bài học giới thiệu về JavaScript cơ bản',
            question_count: 2,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_2',
            course_id: 'course_js101',
            name: 'Biến và Kiểu dữ liệu',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            duration: 900,
            lesson_index: 2,
            description: 'Học về biến và các kiểu dữ liệu trong JavaScript',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_3',
            course_id: 'course_js101',
            name: 'Bài kiểm tra cuối khóa',
            type: 'test',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            duration: 1200,
            lesson_index: 3,
            description: 'Bài kiểm tra đánh giá kiến thức',
            question_count: 5,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
    ],
    lesson_questions: [
        {
            id: 'question_1',
            lesson_id: 'lesson_1',
            trigger_time: 60,
            question: 'JavaScript là ngôn ngữ gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_2',
            lesson_id: 'lesson_1',
            trigger_time: 300,
            question: 'JavaScript chạy được ở đâu?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_3',
            lesson_id: 'lesson_2',
            trigger_time: 120,
            question: 'Keyword nào dùng để khai báo biến?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
    ],
    lesson_answers: [
        // Answers for question 1
        {
            id: 'answer_1',
            question_id: 'question_1',
            content: 'Ngôn ngữ biên dịch',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_2',
            question_id: 'question_1',
            content: 'Ngôn ngữ thông dịch',
            is_correct: true,
            order_index: 2,
        },
        {
            id: 'answer_3',
            question_id: 'question_1',
            content: 'Ngôn ngữ đánh dấu',
            is_correct: false,
            order_index: 3,
        },
        // Answers for question 2
        {
            id: 'answer_4',
            question_id: 'question_2',
            content: 'Chỉ chạy trên server',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_5',
            question_id: 'question_2',
            content: 'Chỉ chạy trên browser',
            is_correct: false,
            order_index: 2,
        },
        {
            id: 'answer_6',
            question_id: 'question_2',
            content: 'Chạy được cả server và browser',
            is_correct: true,
            order_index: 3,
        },
        // Answers for question 3
        {
            id: 'answer_7',
            question_id: 'question_3',
            content: 'var',
            is_correct: true,
            order_index: 1,
        },
        {
            id: 'answer_8',
            question_id: 'question_3',
            content: 'let',
            is_correct: true,
            order_index: 2,
        },
        {
            id: 'answer_9',
            question_id: 'question_3',
            content: 'const',
            is_correct: true,
            order_index: 3,
        },
        {
            id: 'answer_10',
            question_id: 'question_3',
            content: 'Tất cả đều đúng',
            is_correct: true,
            order_index: 4,
        },
    ],
};

export async function seedFirebaseData() {
    console.log('🚀 Starting Firebase data seeding...\n');
    console.log('DB instance type:', typeof db);
    console.log('DB instance:', db);

    // Validate db instance
    if (!db || typeof db !== 'object') {
        throw new Error('Firestore instance is not initialized properly');
    }

    try {
        // Seed teachers
        console.log('📝 Seeding teachers...');
        for (const teacher of sampleData.teachers) {
            console.log('Creating doc for teacher:', teacher.id);
            const teacherRef = doc(db, 'teachers', teacher.id);
            console.log('Doc ref created:', teacherRef);
            await setDoc(teacherRef, teacher);
            console.log('✅ Teacher created:', teacher.id);
        }

        // Seed students
        console.log('👨‍🎓 Seeding students...');
        for (const student of sampleData.students) {
            await setDoc(doc(db, 'students', student.id), student);
        }

        // Seed courses
        console.log('📚 Seeding courses...');
        for (const course of sampleData.courses) {
            await setDoc(doc(db, 'courses', course.id), course);
        }

        // Seed lessons
        console.log('🎯 Seeding lessons...');
        for (const lesson of sampleData.lessons) {
            await setDoc(doc(db, 'lessons', lesson.id), lesson);
        }

        // Seed questions
        console.log('❓ Seeding questions...');
        for (const question of sampleData.lesson_questions) {
            await setDoc(doc(db, 'lesson_questions', question.id), question);
        }

        // Seed answers
        console.log('✅ Seeding answers...');
        for (const answer of sampleData.lesson_answers) {
            await setDoc(doc(db, 'lesson_answers', answer.id), answer);
        }

        // Seed course members
        console.log('👥 Seeding course members...');
        const courseMembers = [];
        for (const student of sampleData.students) {
            const memberId = `${student.id}_${sampleData.courses[0].id}`;
            courseMembers.push({
                id: memberId,
                student_id: student.id,
                course_id: sampleData.courses[0].id,
                progress: 0,
                total_units: sampleData.courses[0].total_lessons,
                total_cups: sampleData.courses[0].total_cups,
                member_cups: 0,
                current_lesson_id: 'lesson_1',
                completion_percentage: 0,
                last_accessed_at: getCurrentTime(),
                enrolled_at: getCurrentTime(),
            });
        }

        for (const member of courseMembers) {
            await setDoc(doc(db, 'course_members', member.id), member);
        }

        // Seed lesson progress
        console.log('📊 Seeding lesson progress...');
        const lessonProgress = [];
        for (const student of sampleData.students) {
            for (const lesson of sampleData.lessons) {
                const progressId = `${student.id}_${lesson.id}`;
                lessonProgress.push({
                    id: progressId,
                    student_id: student.id,
                    lesson_id: lesson.id,
                    course_id: lesson.course_id,
                    is_active: lesson.lesson_index === 1,
                    is_completed: false,
                    reward_earned: 0,
                    current_time: 0,
                    total_watch_time: 0,
                    questions_answered: 0,
                    correct_answers: 0,
                    last_played_at: getCurrentTime(),
                    started_at: getCurrentTime(),
                    completed_at: null,
                });
            }
        }

        for (const progress of lessonProgress) {
            await setDoc(doc(db, 'lesson_progress', progress.id), progress);
        }

        // Seed comments
        console.log('💬 Seeding comments...');
        const comments = [
            {
                id: 'comment_1',
                lesson_id: 'lesson_1',
                student_id: 'student_456',
                student_name: 'Trần Thị B',
                student_avatar: 'https://i.pravatar.cc/150?img=5',
                comment: 'Bài học rất hay và dễ hiểu!',
                likes_count: 2,
                created_at: getCurrentTime(),
                updated_at: getCurrentTime(),
            },
            {
                id: 'comment_2',
                lesson_id: 'lesson_1',
                student_id: 'student_789',
                student_name: 'Lê Văn C',
                student_avatar: 'https://i.pravatar.cc/150?img=8',
                comment: 'Tôi muốn học thêm về ES6',
                likes_count: 1,
                created_at: getCurrentTime(),
                updated_at: getCurrentTime(),
            },
        ];

        for (const comment of comments) {
            await setDoc(doc(db, 'comments', comment.id), comment);
        }

        console.log('\n🎉 Firebase data seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   Teachers: ${sampleData.teachers.length}`);
        console.log(`   Students: ${sampleData.students.length}`);
        console.log(`   Courses: ${sampleData.courses.length}`);
        console.log(`   Lessons: ${sampleData.lessons.length}`);
        console.log(`   Questions: ${sampleData.lesson_questions.length}`);
        console.log(`   Answers: ${sampleData.lesson_answers.length}`);
        console.log(`   Course Members: ${courseMembers.length}`);
        console.log(`   Lesson Progress: ${lessonProgress.length}`);
        console.log(`   Comments: ${comments.length}`);

        return {
            success: true,
            message: 'Seed data thành công!',
            summary: {
                teachers: sampleData.teachers.length,
                students: sampleData.students.length,
                courses: sampleData.courses.length,
                lessons: sampleData.lessons.length,
                questions: sampleData.lesson_questions.length,
                answers: sampleData.lesson_answers.length,
                courseMembers: courseMembers.length,
                lessonProgress: lessonProgress.length,
                comments: comments.length,
            },
        };
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        throw error;
    }
}
