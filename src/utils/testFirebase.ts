import { db } from '@/lib/firebaseConfig';
import { addDoc, collection, getDocs } from 'firebase/firestore';

export async function testFirebaseConnection() {
    console.log('=== Testing Firebase Connection ===');
    console.log('1. DB instance:', db);
    console.log('2. DB type:', typeof db);
    console.log('3. DB constructor:', db?.constructor?.name);

    try {
        // Test 1: Try to get a collection reference
        console.log('\n📝 Test 1: Creating collection reference...');
        const testCollection = collection(db, 'test_connection');
        console.log('✅ Collection ref created:', testCollection);

        // Test 2: Try to add a document
        console.log('\n📝 Test 2: Adding test document...');
        const docRef = await addDoc(testCollection, {
            message: 'Test connection',
            timestamp: new Date().toISOString(),
            test: true,
        });
        console.log('✅ Document added with ID:', docRef.id);

        // Test 3: Try to read documents
        console.log('\n📝 Test 3: Reading documents...');
        const snapshot = await getDocs(testCollection);
        console.log('✅ Found', snapshot.size, 'documents');

        return {
            success: true,
            message: 'Firebase connection successful!',
            docId: docRef.id,
            docsCount: snapshot.size,
        };
    } catch (error) {
        console.error('❌ Firebase test failed:', error);
        console.error('Error details:', {
            name: error instanceof Error ? error.name : 'Unknown',
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
        });

        return {
            success: false,
            message: error instanceof Error ? error.message : 'Unknown error',
            error,
        };
    }
}
