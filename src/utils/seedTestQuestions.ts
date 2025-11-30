import { db } from '@/lib/firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

const getCurrentTime = () => new Date().toISOString();

// Test Questions Data
const testQuestionsData = {
    // JavaScript Test Questions (lesson_3)
    js_test_questions: [
        {
            id: 'question_js_test_1',
            lesson_id: 'lesson_3',
            trigger_time: 0,
            question: 'Cách nào đúng để khai báo một biến trong JavaScript?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_js_test_2',
            lesson_id: 'lesson_3',
            trigger_time: 0,
            question: 'Kiểu dữ liệu nào KHÔNG có trong JavaScript?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_js_test_3',
            lesson_id: 'lesson_3',
            trigger_time: 0,
            question: 'Toán tử nào dùng để so sánh giá trị VÀ kiểu dữ liệu?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_js_test_4',
            lesson_id: 'lesson_3',
            trigger_time: 0,
            question: 'Hàm nào dùng để in ra console trong JavaScript?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_js_test_5',
            lesson_id: 'lesson_3',
            trigger_time: 0,
            question: 'Kết quả của biểu thức: typeof null là gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
    ],
    js_test_answers: [
        // Question 1 answers
        { id: 'answer_js_test_1_1', question_id: 'question_js_test_1', content: 'variable x = 5;', is_correct: false, order_index: 1 },
        { id: 'answer_js_test_1_2', question_id: 'question_js_test_1', content: 'let x = 5;', is_correct: true, order_index: 2 },
        { id: 'answer_js_test_1_3', question_id: 'question_js_test_1', content: 'v x = 5;', is_correct: false, order_index: 3 },
        { id: 'answer_js_test_1_4', question_id: 'question_js_test_1', content: 'dim x = 5;', is_correct: false, order_index: 4 },

        // Question 2 answers
        { id: 'answer_js_test_2_1', question_id: 'question_js_test_2', content: 'String', is_correct: false, order_index: 1 },
        { id: 'answer_js_test_2_2', question_id: 'question_js_test_2', content: 'Boolean', is_correct: false, order_index: 2 },
        { id: 'answer_js_test_2_3', question_id: 'question_js_test_2', content: 'Integer', is_correct: true, order_index: 3 },
        { id: 'answer_js_test_2_4', question_id: 'question_js_test_2', content: 'Object', is_correct: false, order_index: 4 },

        // Question 3 answers
        { id: 'answer_js_test_3_1', question_id: 'question_js_test_3', content: '==', is_correct: false, order_index: 1 },
        { id: 'answer_js_test_3_2', question_id: 'question_js_test_3', content: '===', is_correct: true, order_index: 2 },
        { id: 'answer_js_test_3_3', question_id: 'question_js_test_3', content: '=', is_correct: false, order_index: 3 },
        { id: 'answer_js_test_3_4', question_id: 'question_js_test_3', content: '!=', is_correct: false, order_index: 4 },

        // Question 4 answers
        { id: 'answer_js_test_4_1', question_id: 'question_js_test_4', content: 'print()', is_correct: false, order_index: 1 },
        { id: 'answer_js_test_4_2', question_id: 'question_js_test_4', content: 'console.log()', is_correct: true, order_index: 2 },
        { id: 'answer_js_test_4_3', question_id: 'question_js_test_4', content: 'echo()', is_correct: false, order_index: 3 },
        { id: 'answer_js_test_4_4', question_id: 'question_js_test_4', content: 'log()', is_correct: false, order_index: 4 },

        // Question 5 answers
        { id: 'answer_js_test_5_1', question_id: 'question_js_test_5', content: '"null"', is_correct: false, order_index: 1 },
        { id: 'answer_js_test_5_2', question_id: 'question_js_test_5', content: '"undefined"', is_correct: false, order_index: 2 },
        { id: 'answer_js_test_5_3', question_id: 'question_js_test_5', content: '"object"', is_correct: true, order_index: 3 },
        { id: 'answer_js_test_5_4', question_id: 'question_js_test_5', content: '"number"', is_correct: false, order_index: 4 },
    ],

    // React Native Test Questions (lesson_rn_4)
    rn_test_questions: [
        {
            id: 'question_rn_test_1',
            lesson_id: 'lesson_rn_4',
            trigger_time: 0,
            question: 'Component nào dùng để hiển thị text trong React Native?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_rn_test_2',
            lesson_id: 'lesson_rn_4',
            trigger_time: 0,
            question: 'Hook nào dùng để quản lý state trong functional component?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_rn_test_3',
            lesson_id: 'lesson_rn_4',
            trigger_time: 0,
            question: 'StyleSheet.create() có tác dụng gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_rn_test_4',
            lesson_id: 'lesson_rn_4',
            trigger_time: 0,
            question: 'Component nào dùng để tạo danh sách cuộn hiệu quả?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_rn_test_5',
            lesson_id: 'lesson_rn_4',
            trigger_time: 0,
            question: 'Props trong React Native có thể thay đổi được không?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
    ],
    rn_test_answers: [
        // Question 1 answers
        { id: 'answer_rn_test_1_1', question_id: 'question_rn_test_1', content: '<div>', is_correct: false, order_index: 1 },
        { id: 'answer_rn_test_1_2', question_id: 'question_rn_test_1', content: '<Text>', is_correct: true, order_index: 2 },
        { id: 'answer_rn_test_1_3', question_id: 'question_rn_test_1', content: '<p>', is_correct: false, order_index: 3 },
        { id: 'answer_rn_test_1_4', question_id: 'question_rn_test_1', content: '<Label>', is_correct: false, order_index: 4 },

        // Question 2 answers
        { id: 'answer_rn_test_2_1', question_id: 'question_rn_test_2', content: 'useEffect', is_correct: false, order_index: 1 },
        { id: 'answer_rn_test_2_2', question_id: 'question_rn_test_2', content: 'useState', is_correct: true, order_index: 2 },
        { id: 'answer_rn_test_2_3', question_id: 'question_rn_test_2', content: 'useContext', is_correct: false, order_index: 3 },
        { id: 'answer_rn_test_2_4', question_id: 'question_rn_test_2', content: 'useReducer', is_correct: false, order_index: 4 },

        // Question 3 answers
        { id: 'answer_rn_test_3_1', question_id: 'question_rn_test_3', content: 'Tạo CSS file', is_correct: false, order_index: 1 },
        { id: 'answer_rn_test_3_2', question_id: 'question_rn_test_3', content: 'Tối ưu performance cho styles', is_correct: true, order_index: 2 },
        { id: 'answer_rn_test_3_3', question_id: 'question_rn_test_3', content: 'Import styles từ file khác', is_correct: false, order_index: 3 },
        { id: 'answer_rn_test_3_4', question_id: 'question_rn_test_3', content: 'Không có tác dụng gì', is_correct: false, order_index: 4 },

        // Question 4 answers
        { id: 'answer_rn_test_4_1', question_id: 'question_rn_test_4', content: 'ScrollView', is_correct: false, order_index: 1 },
        { id: 'answer_rn_test_4_2', question_id: 'question_rn_test_4', content: 'FlatList', is_correct: true, order_index: 2 },
        { id: 'answer_rn_test_4_3', question_id: 'question_rn_test_4', content: 'ListView', is_correct: false, order_index: 3 },
        { id: 'answer_rn_test_4_4', question_id: 'question_rn_test_4', content: 'RecyclerView', is_correct: false, order_index: 4 },

        // Question 5 answers
        { id: 'answer_rn_test_5_1', question_id: 'question_rn_test_5', content: 'Có, props có thể thay đổi', is_correct: false, order_index: 1 },
        { id: 'answer_rn_test_5_2', question_id: 'question_rn_test_5', content: 'Không, props là read-only', is_correct: true, order_index: 2 },
        { id: 'answer_rn_test_5_3', question_id: 'question_rn_test_5', content: 'Chỉ thay đổi được trong class component', is_correct: false, order_index: 3 },
        { id: 'answer_rn_test_5_4', question_id: 'question_rn_test_5', content: 'Tùy thuộc vào component', is_correct: false, order_index: 4 },
    ],

    // Python Test Questions (lesson_py_5)
    py_test_questions: [
        {
            id: 'question_py_test_1',
            lesson_id: 'lesson_py_5',
            trigger_time: 0,
            question: 'Cách nào đúng để comment một dòng trong Python?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_py_test_2',
            lesson_id: 'lesson_py_5',
            trigger_time: 0,
            question: 'Phương thức nào dùng để thêm phần tử vào cuối list?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_py_test_3',
            lesson_id: 'lesson_py_5',
            trigger_time: 0,
            question: 'Từ khóa nào dùng để định nghĩa class trong Python?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_py_test_4',
            lesson_id: 'lesson_py_5',
            trigger_time: 0,
            question: 'Kết quả của 5 // 2 trong Python là gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_py_test_5',
            lesson_id: 'lesson_py_5',
            trigger_time: 0,
            question: 'Phương thức __init__ trong Python có tác dụng gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
    ],
    py_test_answers: [
        // Question 1 answers
        { id: 'answer_py_test_1_1', question_id: 'question_py_test_1', content: '// comment', is_correct: false, order_index: 1 },
        { id: 'answer_py_test_1_2', question_id: 'question_py_test_1', content: '# comment', is_correct: true, order_index: 2 },
        { id: 'answer_py_test_1_3', question_id: 'question_py_test_1', content: '/* comment */', is_correct: false, order_index: 3 },
        { id: 'answer_py_test_1_4', question_id: 'question_py_test_1', content: '-- comment', is_correct: false, order_index: 4 },

        // Question 2 answers
        { id: 'answer_py_test_2_1', question_id: 'question_py_test_2', content: 'add()', is_correct: false, order_index: 1 },
        { id: 'answer_py_test_2_2', question_id: 'question_py_test_2', content: 'append()', is_correct: true, order_index: 2 },
        { id: 'answer_py_test_2_3', question_id: 'question_py_test_2', content: 'push()', is_correct: false, order_index: 3 },
        { id: 'answer_py_test_2_4', question_id: 'question_py_test_2', content: 'insert()', is_correct: false, order_index: 4 },

        // Question 3 answers
        { id: 'answer_py_test_3_1', question_id: 'question_py_test_3', content: 'def', is_correct: false, order_index: 1 },
        { id: 'answer_py_test_3_2', question_id: 'question_py_test_3', content: 'class', is_correct: true, order_index: 2 },
        { id: 'answer_py_test_3_3', question_id: 'question_py_test_3', content: 'function', is_correct: false, order_index: 3 },
        { id: 'answer_py_test_3_4', question_id: 'question_py_test_3', content: 'object', is_correct: false, order_index: 4 },

        // Question 4 answers
        { id: 'answer_py_test_4_1', question_id: 'question_py_test_4', content: '2.5', is_correct: false, order_index: 1 },
        { id: 'answer_py_test_4_2', question_id: 'question_py_test_4', content: '2', is_correct: true, order_index: 2 },
        { id: 'answer_py_test_4_3', question_id: 'question_py_test_4', content: '3', is_correct: false, order_index: 3 },
        { id: 'answer_py_test_4_4', question_id: 'question_py_test_4', content: '2.0', is_correct: false, order_index: 4 },

        // Question 5 answers
        { id: 'answer_py_test_5_1', question_id: 'question_py_test_5', content: 'Khởi tạo object', is_correct: true, order_index: 1 },
        { id: 'answer_py_test_5_2', question_id: 'question_py_test_5', content: 'Kết thúc class', is_correct: false, order_index: 2 },
        { id: 'answer_py_test_5_3', question_id: 'question_py_test_5', content: 'Import module', is_correct: false, order_index: 3 },
        { id: 'answer_py_test_5_4', question_id: 'question_py_test_5', content: 'Định nghĩa hàm', is_correct: false, order_index: 4 },
    ],

    // Node.js Test Questions (lesson_node_4)
    node_test_questions: [
        {
            id: 'question_node_test_1',
            lesson_id: 'lesson_node_4',
            trigger_time: 0,
            question: 'NPM là viết tắt của gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_node_test_2',
            lesson_id: 'lesson_node_4',
            trigger_time: 0,
            question: 'Phương thức HTTP nào dùng để tạo mới resource?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_node_test_3',
            lesson_id: 'lesson_node_4',
            trigger_time: 0,
            question: 'Middleware trong Express.js là gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_node_test_4',
            lesson_id: 'lesson_node_4',
            trigger_time: 0,
            question: 'MongoDB là loại database gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
        {
            id: 'question_node_test_5',
            lesson_id: 'lesson_node_4',
            trigger_time: 0,
            question: 'Async/await trong Node.js dùng để làm gì?',
            question_type: 'multiple_choice',
            duration: 30,
            points: 2,
            created_at: getCurrentTime(),
        },
    ],
    node_test_answers: [
        // Question 1 answers
        { id: 'answer_node_test_1_1', question_id: 'question_node_test_1', content: 'Node Package Manager', is_correct: true, order_index: 1 },
        { id: 'answer_node_test_1_2', question_id: 'question_node_test_1', content: 'New Project Manager', is_correct: false, order_index: 2 },
        { id: 'answer_node_test_1_3', question_id: 'question_node_test_1', content: 'Node Program Module', is_correct: false, order_index: 3 },
        { id: 'answer_node_test_1_4', question_id: 'question_node_test_1', content: 'Network Package Manager', is_correct: false, order_index: 4 },

        // Question 2 answers
        { id: 'answer_node_test_2_1', question_id: 'question_node_test_2', content: 'GET', is_correct: false, order_index: 1 },
        { id: 'answer_node_test_2_2', question_id: 'question_node_test_2', content: 'POST', is_correct: true, order_index: 2 },
        { id: 'answer_node_test_2_3', question_id: 'question_node_test_2', content: 'PUT', is_correct: false, order_index: 3 },
        { id: 'answer_node_test_2_4', question_id: 'question_node_test_2', content: 'DELETE', is_correct: false, order_index: 4 },

        // Question 3 answers
        { id: 'answer_node_test_3_1', question_id: 'question_node_test_3', content: 'Một loại database', is_correct: false, order_index: 1 },
        { id: 'answer_node_test_3_2', question_id: 'question_node_test_3', content: 'Hàm xử lý request/response', is_correct: true, order_index: 2 },
        { id: 'answer_node_test_3_3', question_id: 'question_node_test_3', content: 'Một framework', is_correct: false, order_index: 3 },
        { id: 'answer_node_test_3_4', question_id: 'question_node_test_3', content: 'Một package manager', is_correct: false, order_index: 4 },

        // Question 4 answers
        { id: 'answer_node_test_4_1', question_id: 'question_node_test_4', content: 'SQL Database', is_correct: false, order_index: 1 },
        { id: 'answer_node_test_4_2', question_id: 'question_node_test_4', content: 'NoSQL Database', is_correct: true, order_index: 2 },
        { id: 'answer_node_test_4_3', question_id: 'question_node_test_4', content: 'Graph Database', is_correct: false, order_index: 3 },
        { id: 'answer_node_test_4_4', question_id: 'question_node_test_4', content: 'In-memory Database', is_correct: false, order_index: 4 },

        // Question 5 answers
        { id: 'answer_node_test_5_1', question_id: 'question_node_test_5', content: 'Xử lý bất đồng bộ dễ đọc hơn', is_correct: true, order_index: 1 },
        { id: 'answer_node_test_5_2', question_id: 'question_node_test_5', content: 'Tăng tốc độ xử lý', is_correct: false, order_index: 2 },
        { id: 'answer_node_test_5_3', question_id: 'question_node_test_5', content: 'Giảm memory usage', is_correct: false, order_index: 3 },
        { id: 'answer_node_test_5_4', question_id: 'question_node_test_5', content: 'Bảo mật tốt hơn', is_correct: false, order_index: 4 },
    ],
};

export async function seedTestQuestions() {
    console.log('🚀 Starting test questions seeding...\n');

    if (!db || typeof db !== 'object') {
        throw new Error('Firestore instance is not initialized properly');
    }

    try {
        // Seed all test questions
        console.log('❓ Seeding test questions...');
        const allQuestions = [
            ...testQuestionsData.js_test_questions,
            ...testQuestionsData.rn_test_questions,
            ...testQuestionsData.py_test_questions,
            ...testQuestionsData.node_test_questions,
        ];

        for (const question of allQuestions) {
            await setDoc(doc(db, 'lesson_questions', question.id), question);
        }

        // Seed all test answers
        console.log('✅ Seeding test answers...');
        const allAnswers = [
            ...testQuestionsData.js_test_answers,
            ...testQuestionsData.rn_test_answers,
            ...testQuestionsData.py_test_answers,
            ...testQuestionsData.node_test_answers,
        ];

        for (const answer of allAnswers) {
            await setDoc(doc(db, 'lesson_answers', answer.id), answer);
        }

        console.log('\n🎉 Test questions seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   JavaScript Test: ${testQuestionsData.js_test_questions.length} questions, ${testQuestionsData.js_test_answers.length} answers`);
        console.log(`   React Native Test: ${testQuestionsData.rn_test_questions.length} questions, ${testQuestionsData.rn_test_answers.length} answers`);
        console.log(`   Python Test: ${testQuestionsData.py_test_questions.length} questions, ${testQuestionsData.py_test_answers.length} answers`);
        console.log(`   Node.js Test: ${testQuestionsData.node_test_questions.length} questions, ${testQuestionsData.node_test_answers.length} answers`);
        console.log(`   Total: ${allQuestions.length} questions, ${allAnswers.length} answers`);

        return {
            success: true,
            message: 'Seed test questions thành công!',
            summary: {
                totalQuestions: allQuestions.length,
                totalAnswers: allAnswers.length,
                tests: {
                    javascript: testQuestionsData.js_test_questions.length,
                    reactNative: testQuestionsData.rn_test_questions.length,
                    python: testQuestionsData.py_test_questions.length,
                    nodejs: testQuestionsData.node_test_questions.length,
                },
            },
        };
    } catch (error) {
        console.error('❌ Error seeding test questions:', error);
        throw error;
    }
}
