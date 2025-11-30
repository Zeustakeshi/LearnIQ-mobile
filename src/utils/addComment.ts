import { db } from '@/lib/firebaseConfig';
import { collection, deleteDoc, doc, getDoc, getDocs, increment, query, setDoc, updateDoc, where } from 'firebase/firestore';

export interface AddCommentParams {
    lessonId: string;
    studentId: string;
    studentName: string;
    studentAvatar: string;
    comment: string;
}

/**
 * Thêm bình luận mới vào bài học
 */
export async function addComment(params: AddCommentParams): Promise<boolean> {
    try {
        const { lessonId, studentId, studentName, studentAvatar, comment } = params;

        if (!lessonId || !studentId || !comment.trim()) {
            console.error('Missing required fields');
            return false;
        }

        // Tạo ID cho comment
        const commentId = `comment_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        const now = new Date().toISOString();

        // Tạo comment document
        const commentData = {
            id: commentId,
            lesson_id: lessonId,
            student_id: studentId,
            student_name: studentName,
            student_avatar: studentAvatar || '',
            comment: comment.trim(),
            likes_count: 0,
            created_at: now,
            updated_at: now,
        };

        // Lưu vào Firestore
        const commentRef = doc(db, 'comments', commentId);
        await setDoc(commentRef, commentData);

        console.log('Comment added successfully:', commentId);
        return true;
    } catch (error) {
        console.error('Error adding comment:', error);
        return false;
    }
}

/**
 * Lấy danh sách bình luận của bài học
 */
export async function getLessonComments(lessonId: string) {
    try {
        const commentsRef = collection(db, 'comments');
        const commentsQuery = query(commentsRef, where('lesson_id', '==', lessonId));
        const commentsSnapshot = await getDocs(commentsQuery);

        const comments = commentsSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: data.id,
                student_id: data.student_id,
                student_name: data.student_name,
                student_avatar: data.student_avatar,
                comment: data.comment,
                likes_count: data.likes_count || 0,
                created_at: data.created_at,
                updated_at: data.updated_at,
            };
        });

        // Sort by created_at descending
        comments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        return comments;
    } catch (error) {
        console.error('Error getting comments:', error);
        return [];
    }
}

/**
 * Kiểm tra user đã like comment chưa
 */
export async function checkCommentLiked(commentId: string, userId: string): Promise<boolean> {
    try {
        const likeId = `${commentId}_${userId}`;
        const likeRef = doc(db, 'comment_likes', likeId);
        const likeDoc = await getDoc(likeRef);
        return likeDoc.exists();
    } catch (error) {
        console.error('Error checking comment like:', error);
        return false;
    }
}

/**
 * Like bình luận
 */
export async function likeComment(commentId: string, userId: string): Promise<boolean> {
    try {
        const likeId = `${commentId}_${userId}`;

        // Kiểm tra đã like chưa
        const isLiked = await checkCommentLiked(commentId, userId);
        if (isLiked) {
            console.log('Already liked this comment');
            return false;
        }

        // Tạo like document
        const likeRef = doc(db, 'comment_likes', likeId);
        await setDoc(likeRef, {
            comment_id: commentId,
            user_id: userId,
            created_at: new Date().toISOString(),
        });

        // Tăng likes_count trong comment
        const commentRef = doc(db, 'comments', commentId);
        await updateDoc(commentRef, {
            likes_count: increment(1),
        });

        console.log('Comment liked successfully');
        return true;
    } catch (error) {
        console.error('Error liking comment:', error);
        return false;
    }
}

/**
 * Unlike bình luận
 */
export async function unlikeComment(commentId: string, userId: string): Promise<boolean> {
    try {
        const likeId = `${commentId}_${userId}`;

        // Kiểm tra đã like chưa
        const isLiked = await checkCommentLiked(commentId, userId);
        if (!isLiked) {
            console.log('Not liked this comment yet');
            return false;
        }

        // Xóa like document
        const likeRef = doc(db, 'comment_likes', likeId);
        await deleteDoc(likeRef);

        // Giảm likes_count trong comment
        const commentRef = doc(db, 'comments', commentId);
        await updateDoc(commentRef, {
            likes_count: increment(-1),
        });

        console.log('Comment unliked successfully');
        return true;
    } catch (error) {
        console.error('Error unliking comment:', error);
        return false;
    }
}

/**
 * Toggle like/unlike bình luận
 */
export async function toggleCommentLike(commentId: string, userId: string): Promise<{ success: boolean; isLiked: boolean }> {
    try {
        const isLiked = await checkCommentLiked(commentId, userId);

        if (isLiked) {
            const success = await unlikeComment(commentId, userId);
            return { success, isLiked: false };
        } else {
            const success = await likeComment(commentId, userId);
            return { success, isLiked: true };
        }
    } catch (error) {
        console.error('Error toggling comment like:', error);
        return { success: false, isLiked: false };
    }
}

/**
 * Lấy danh sách comment IDs mà user đã like
 */
export async function getUserLikedComments(userId: string, commentIds: string[]): Promise<Set<string>> {
    try {
        if (commentIds.length === 0) return new Set();

        const likesRef = collection(db, 'comment_likes');
        const likesQuery = query(
            likesRef,
            where('user_id', '==', userId)
        );

        const likesSnapshot = await getDocs(likesQuery);
        const likedCommentIds = new Set<string>();

        likesSnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (commentIds.includes(data.comment_id)) {
                likedCommentIds.add(data.comment_id);
            }
        });

        return likedCommentIds;
    } catch (error) {
        console.error('Error getting user liked comments:', error);
        return new Set();
    }
}
