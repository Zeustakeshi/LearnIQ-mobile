import { db } from '@/lib/firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

const getCurrentTime = () => new Date().toISOString();

// Additional Sample Data
const additionalData = {
    courses: [
        {
            id: 'course_react101',
            name: 'React Native Cơ Bản',
            short_code: 'RN101',
            thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
            owner_id: 'teacher_123',
            total_lessons: 4,
            total_cups: 40,
            created_at: getCurrentTime(),
            updated_at: getCurrentTime(),
        },
        {
            id: 'course_python101',
            name: 'Python Cho Người Mới Bắt Đầu',
            short_code: 'PY101',
            thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400',
            owner_id: 'teacher_123',
            total_lessons: 5,
            total_cups: 50,
            created_at: getCurrentTime(),
            updated_at: getCurrentTime(),
        },
        {
            id: 'course_nodejs101',
            name: 'Node.js Backend Development',
            short_code: 'NODE101',
            thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400',
            owner_id: 'teacher_123',
            total_lessons: 4,
            total_cups: 40,
            created_at: getCurrentTime(),
            updated_at: getCurrentTime(),
        },
    ],
    lessons: [
        // React Native Course Lessons
        {
            id: 'lesson_rn_1',
            course_id: 'course_react101',
            name: 'Giới thiệu React Native',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: 720,
            lesson_index: 1,
            description: 'Tìm hiểu về React Native và cách xây dựng ứng dụng mobile',
            question_count: 2,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_rn_2',
            course_id: 'course_react101',
            name: 'Components và Props',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            duration: 840,
            lesson_index: 2,
            description: 'Học cách tạo và sử dụng components trong React Native',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_rn_3',
            course_id: 'course_react101',
            name: 'State và Lifecycle',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            duration: 960,
            lesson_index: 3,
            description: 'Quản lý state và lifecycle trong React Native',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_rn_4',
            course_id: 'course_react101',
            name: 'Bài kiểm tra React Native',
            type: 'test',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
            duration: 1200,
            lesson_index: 4,
            description: 'Kiểm tra kiến thức về React Native',
            question_count: 5,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        // Python Course Lessons
        {
            id: 'lesson_py_1',
            course_id: 'course_python101',
            name: 'Python Cơ Bản',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: 600,
            lesson_index: 1,
            description: 'Giới thiệu về Python và cú pháp cơ bản',
            question_count: 2,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_py_2',
            course_id: 'course_python101',
            name: 'Cấu trúc dữ liệu',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            duration: 900,
            lesson_index: 2,
            description: 'List, Tuple, Dictionary và Set trong Python',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_py_3',
            course_id: 'course_python101',
            name: 'Functions và Modules',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            duration: 780,
            lesson_index: 3,
            description: 'Tạo và sử dụng functions, modules trong Python',
            question_count: 2,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_py_4',
            course_id: 'course_python101',
            name: 'OOP trong Python',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
            duration: 1080,
            lesson_index: 4,
            description: 'Lập trình hướng đối tượng với Python',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_py_5',
            course_id: 'course_python101',
            name: 'Bài kiểm tra Python',
            type: 'test',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
            duration: 1200,
            lesson_index: 5,
            description: 'Đánh giá kiến thức Python tổng hợp',
            question_count: 5,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        // Node.js Course Lessons
        {
            id: 'lesson_node_1',
            course_id: 'course_nodejs101',
            name: 'Giới thiệu Node.js',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: 660,
            lesson_index: 1,
            description: 'Tìm hiểu về Node.js và npm',
            question_count: 2,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_node_2',
            course_id: 'course_nodejs101',
            name: 'Express.js Framework',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            duration: 900,
            lesson_index: 2,
            description: 'Xây dựng REST API với Express.js',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_node_3',
            course_id: 'course_nodejs101',
            name: 'Database và MongoDB',
            type: 'lesson',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            duration: 1020,
            lesson_index: 3,
            description: 'Kết nối và làm việc với MongoDB',
            question_count: 3,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
        {
            id: 'lesson_node_4',
            course_id: 'course_nodejs101',
            name: 'Bài kiểm tra Node.js',
            type: 'test',
            video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
            duration: 1200,
            lesson_index: 4,
            description: 'Kiểm tra kiến thức Node.js backend',
            question_count: 5,
            cups_reward: 10,
            created_at: getCurrentTime(),
        },
    ],
    lesson_questions: [
        // React Native Questions
        {
            id: 'question_rn_1',
            lesson_id: 'lesson_rn_1',
            trigger_time: 60,
            question: 'React Native sử dụng ngôn ngữ nào?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_rn_2',
            lesson_id: 'lesson_rn_1',
            trigger_time: 300,
            question: 'React Native có thể build app cho nền tảng nào?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_rn_3',
            lesson_id: 'lesson_rn_2',
            trigger_time: 120,
            question: 'Props trong React Native là gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        // Python Questions
        {
            id: 'question_py_1',
            lesson_id: 'lesson_py_1',
            trigger_time: 60,
            question: 'Python là ngôn ngữ gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_py_2',
            lesson_id: 'lesson_py_2',
            trigger_time: 120,
            question: 'Cấu trúc dữ liệu nào không thể thay đổi trong Python?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        // Node.js Questions
        {
            id: 'question_node_1',
            lesson_id: 'lesson_node_1',
            trigger_time: 60,
            question: 'Node.js chạy trên engine nào?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_node_2',
            lesson_id: 'lesson_node_2',
            trigger_time: 120,
            question: 'Express.js là gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 5,
            created_at: getCurrentTime(),
        },
    ],
    lesson_answers: [
        // React Native Answers
        {
            id: 'answer_rn_1',
            question_id: 'question_rn_1',
            content: 'Java',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_rn_2',
            question_id: 'question_rn_1',
            content: 'JavaScript/TypeScript',
            is_correct: true,
            order_index: 2,
        },
        {
            id: 'answer_rn_3',
            question_id: 'question_rn_1',
            content: 'Swift',
            is_correct: false,
            order_index: 3,
        },
        {
            id: 'answer_rn_4',
            question_id: 'question_rn_2',
            content: 'Chỉ iOS',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_rn_5',
            question_id: 'question_rn_2',
            content: 'Chỉ Android',
            is_correct: false,
            order_index: 2,
        },
        {
            id: 'answer_rn_6',
            question_id: 'question_rn_2',
            content: 'Cả iOS và Android',
            is_correct: true,
            order_index: 3,
        },
        {
            id: 'answer_rn_7',
            question_id: 'question_rn_3',
            content: 'Dữ liệu truyền từ parent xuống child component',
            is_correct: true,
            order_index: 1,
        },
        {
            id: 'answer_rn_8',
            question_id: 'question_rn_3',
            content: 'Dữ liệu nội bộ của component',
            is_correct: false,
            order_index: 2,
        },
        // Python Answers
        {
            id: 'answer_py_1',
            question_id: 'question_py_1',
            content: 'Ngôn ngữ biên dịch',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_py_2',
            question_id: 'question_py_1',
            content: 'Ngôn ngữ thông dịch',
            is_correct: true,
            order_index: 2,
        },
        {
            id: 'answer_py_3',
            question_id: 'question_py_2',
            content: 'List',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_py_4',
            question_id: 'question_py_2',
            content: 'Tuple',
            is_correct: true,
            order_index: 2,
        },
        {
            id: 'answer_py_5',
            question_id: 'question_py_2',
            content: 'Dictionary',
            is_correct: false,
            order_index: 3,
        },
        // Node.js Answers
        {
            id: 'answer_node_1',
            question_id: 'question_node_1',
            content: 'SpiderMonkey',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_node_2',
            question_id: 'question_node_1',
            content: 'V8 Engine',
            is_correct: true,
            order_index: 2,
        },
        {
            id: 'answer_node_3',
            question_id: 'question_node_2',
            content: 'Database',
            is_correct: false,
            order_index: 1,
        },
        {
            id: 'answer_node_4',
            question_id: 'question_node_2',
            content: 'Web Framework',
            is_correct: true,
            order_index: 2,
        },
    ],
};

export async function seedFirebaseData2() {
    console.log('🚀 Starting additional Firebase data seeding...\n');

    if (!db || typeof db !== 'object') {
        throw new Error('Firestore instance is not initialized properly');
    }

    try {
        // Seed additional courses
        console.log('📚 Seeding additional courses...');
        for (const course of additionalData.courses) {
            await setDoc(doc(db, 'courses', course.id), course);
            console.log('✅ Course created:', course.name);
        }

        // Seed additional lessons
        console.log('🎯 Seeding additional lessons...');
        for (const lesson of additionalData.lessons) {
            await setDoc(doc(db, 'lessons', lesson.id), lesson);
        }

        // Seed additional questions
        console.log('❓ Seeding additional questions...');
        for (const question of additionalData.lesson_questions) {
            await setDoc(doc(db, 'lesson_questions', question.id), question);
        }

        // Seed additional answers
        console.log('✅ Seeding additional answers...');
        for (const answer of additionalData.lesson_answers) {
            await setDoc(doc(db, 'lesson_answers', answer.id), answer);
        }

        // Seed course members for new courses
        console.log('👥 Seeding course members for new courses...');
        const students = ['student_456', 'student_789'];
        const courseMembers = [];

        for (const course of additionalData.courses) {
            for (const studentId of students) {
                const memberId = `${studentId}_${course.id}`;
                courseMembers.push({
                    id: memberId,
                    student_id: studentId,
                    course_id: course.id,
                    progress: 0,
                    total_units: course.total_lessons,
                    total_cups: course.total_cups,
                    member_cups: 0,
                    current_lesson_id: additionalData.lessons.find(l => l.course_id === course.id)?.id || '',
                    completion_percentage: 0,
                    last_accessed_at: getCurrentTime(),
                    enrolled_at: getCurrentTime(),
                });
            }
        }

        for (const member of courseMembers) {
            await setDoc(doc(db, 'course_members', member.id), member);
        }

        // Seed lesson progress for new lessons
        console.log('📊 Seeding lesson progress for new lessons...');
        const lessonProgress = [];

        for (const studentId of students) {
            for (const lesson of additionalData.lessons) {
                const progressId = `${studentId}_${lesson.id}`;
                lessonProgress.push({
                    id: progressId,
                    student_id: studentId,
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

        // Seed some comments for new lessons
        console.log('💬 Seeding comments for new lessons...');
        const comments = [
            {
                id: 'comment_rn_1',
                lesson_id: 'lesson_rn_1',
                student_id: 'student_456',
                student_name: 'Trần Thị B',
                student_avatar: 'https://i.pravatar.cc/150?img=5',
                comment: 'React Native thật tuyệt vời!',
                likes_count: 3,
                created_at: getCurrentTime(),
                updated_at: getCurrentTime(),
            },
            {
                id: 'comment_py_1',
                lesson_id: 'lesson_py_1',
                student_id: 'student_789',
                student_name: 'Lê Văn C',
                student_avatar: 'https://i.pravatar.cc/150?img=8',
                comment: 'Python dễ học quá!',
                likes_count: 2,
                created_at: getCurrentTime(),
                updated_at: getCurrentTime(),
            },
            {
                id: 'comment_node_1',
                lesson_id: 'lesson_node_1',
                student_id: 'student_456',
                student_name: 'Trần Thị B',
                student_avatar: 'https://i.pravatar.cc/150?img=5',
                comment: 'Node.js rất mạnh mẽ cho backend',
                likes_count: 4,
                created_at: getCurrentTime(),
                updated_at: getCurrentTime(),
            },
        ];

        for (const comment of comments) {
            await setDoc(doc(db, 'comments', comment.id), comment);
        }

        console.log('\n🎉 Additional Firebase data seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   New Courses: ${additionalData.courses.length}`);
        console.log(`   New Lessons: ${additionalData.lessons.length}`);
        console.log(`   New Questions: ${additionalData.lesson_questions.length}`);
        console.log(`   New Answers: ${additionalData.lesson_answers.length}`);
        console.log(`   New Course Members: ${courseMembers.length}`);
        console.log(`   New Lesson Progress: ${lessonProgress.length}`);
        console.log(`   New Comments: ${comments.length}`);

        return {
            success: true,
            message: 'Seed data bổ sung thành công!',
            summary: {
                courses: additionalData.courses.length,
                lessons: additionalData.lessons.length,
                questions: additionalData.lesson_questions.length,
                answers: additionalData.lesson_answers.length,
                courseMembers: courseMembers.length,
                lessonProgress: lessonProgress.length,
                comments: comments.length,
            },
        };
    } catch (error) {
        console.error('❌ Error seeding additional data:', error);
        throw error;
    }
}
