import { getApp, getApps, initializeApp } from 'firebase/app';
// Import các services bạn muốn sử dụng
// import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// import { getDatabase } from 'firebase/database';
// import { getStorage } from 'firebase/storage';

// Cấu hình Firebase - sử dụng biến môi trường để bảo mật
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Khởi tạo Firebase - tránh init nhiều lần
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Export các services bạn cần sử dụng
// export const auth = getAuth(app);
export const db = getFirestore(app);
// export const database = getDatabase(app);
// export const storage = getStorage(app);

export default app;
