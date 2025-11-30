import { db } from '@/lib/firebaseConfig';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore';

async function deleteCollection(collectionName: string) {
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);

    const deletePromises = snapshot.docs.map((document) => deleteDoc(doc(db, collectionName, document.id)));

    await Promise.all(deletePromises);
    console.log(`✅ Deleted ${snapshot.size} documents from ${collectionName}`);
    return snapshot.size;
}

export async function cleanupFirebaseData() {
    const collections = [
        'comments',
        'lesson_progress',
        'course_members',
        'lesson_answers',
        'lesson_questions',
        'lessons',
        'courses',
        'students',
        'teachers',
    ];

    console.log('🧹 Starting data cleanup...\n');

    const summary: Record<string, number> = {};

    for (const collectionName of collections) {
        try {
            const count = await deleteCollection(collectionName);
            summary[collectionName] = count;
        } catch (error) {
            console.log(`⚠️  No data in ${collectionName} or error: ${error}`);
            summary[collectionName] = 0;
        }
    }

    console.log('\n🎉 Cleanup completed!');

    return {
        success: true,
        message: 'Cleanup thành công!',
        summary,
    };
}
