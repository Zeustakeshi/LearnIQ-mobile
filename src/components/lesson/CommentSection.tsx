import { LessonComment } from '@/utils/getLessonDetail';
import Feather from '@expo/vector-icons/Feather';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, TextInput, View } from 'react-native';

interface CommentSectionProps {
    comments: LessonComment[];
    onAddComment: (comment: string) => Promise<void>;
    onLikeComment: (commentId: string) => Promise<void>;
    likedComments: Set<string>;
    loading?: boolean;
}

const CommentSection: React.FC<CommentSectionProps> = ({
    comments,
    onAddComment,
    onLikeComment,
    likedComments,
    loading = false
}) => {
    const [commentText, setCommentText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [likingComments, setLikingComments] = useState<Set<string>>(new Set());

    const handleSubmit = async () => {
        if (!commentText.trim()) {
            Alert.alert('Thông báo', 'Vui lòng nhập nội dung bình luận');
            return;
        }

        setSubmitting(true);
        try {
            await onAddComment(commentText.trim());
            setCommentText('');
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể gửi bình luận. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return 'Vừa xong';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
        return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    return (
        <View className="mt-6 pb-6">
            {/* Section Header */}
            <View className="px-4 mb-4">
                <View className="flex-row items-center gap-2 mb-1">
                    <Feather name="message-circle" size={20} color="#3B82F6" />
                    <Text className="text-lg font-bold text-gray-800">
                        Bình luận
                    </Text>
                </View>
                {comments.length > 0 && (
                    <Text className="text-sm text-gray-500 ml-7">
                        {comments.length} bình luận
                    </Text>
                )}
            </View>

            {/* Comment Input */}
            <View className="px-4 mb-6">
                <View className="bg-white rounded-2xl border-2 border-gray-200 overflow-hidden shadow-sm">
                    <TextInput
                        value={commentText}
                        onChangeText={setCommentText}
                        placeholder="Chia sẻ suy nghĩ của bạn về bài học này..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={3}
                        className="text-gray-800 text-base px-4 pt-4 pb-2 min-h-[80px]"
                        editable={!submitting}
                        style={{ textAlignVertical: 'top' }}
                    />
                    <View className="flex-row items-center justify-between px-4 py-3 bg-gray-50 border-t border-gray-100">
                        <Text className="text-xs text-gray-400">
                            {commentText.length}/500 ký tự
                        </Text>
                        <Pressable
                            onPress={handleSubmit}
                            disabled={submitting || !commentText.trim()}
                            className={`py-2.5 px-5 rounded-xl flex-row items-center gap-2 ${submitting || !commentText.trim()
                                ? 'bg-gray-200'
                                : 'bg-blue-600 active:bg-blue-700'
                                }`}
                        >
                            {submitting ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <>
                                    <Feather name="send" size={16} color="#fff" />
                                    <Text className="text-white font-bold text-sm">Gửi</Text>
                                </>
                            )}
                        </Pressable>
                    </View>
                </View>
            </View>

            {/* Comments List */}
            {loading ? (
                <View className="py-12 items-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="text-gray-500 text-sm mt-3">Đang tải bình luận...</Text>
                </View>
            ) : comments.length > 0 ? (
                <View className="px-4">
                    {comments.map((comment, index) => (
                        <View
                            key={comment.id}
                            className={`bg-white rounded-2xl p-4 shadow-sm border border-gray-100 ${index < comments.length - 1 ? 'mb-3' : ''
                                }`}
                        >
                            <View className="flex-row items-start gap-3">
                                {/* Avatar */}
                                {comment.student_avatar ? (
                                    <Image
                                        source={{ uri: comment.student_avatar }}
                                        className="w-11 h-11 rounded-full bg-gray-200"
                                    />
                                ) : (
                                    <View className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 items-center justify-center shadow-sm">
                                        <Text className="text-white font-bold text-lg">
                                            {comment.student_name.charAt(0).toUpperCase()}
                                        </Text>
                                    </View>
                                )}

                                {/* Comment Content */}
                                <View className="flex-1">
                                    <View className="flex-row items-center justify-between mb-1">
                                        <Text className="font-bold text-gray-900 text-base">
                                            {comment.student_name}
                                        </Text>
                                        <Text className="text-xs text-gray-400">
                                            {formatTimeAgo(comment.created_at)}
                                        </Text>
                                    </View>

                                    <Text className="text-gray-700 text-sm leading-5 mb-3">
                                        {comment.comment}
                                    </Text>

                                    {/* Actions */}
                                    <View className="flex-row items-center gap-4">
                                        <Pressable
                                            className="flex-row items-center gap-1.5 active:opacity-60"
                                            onPress={async () => {
                                                if (likingComments.has(comment.id)) return;

                                                setLikingComments(prev => new Set(prev).add(comment.id));
                                                try {
                                                    await onLikeComment(comment.id);
                                                } catch (error) {
                                                    Alert.alert('Lỗi', 'Không thể thích bình luận');
                                                } finally {
                                                    setLikingComments(prev => {
                                                        const newSet = new Set(prev);
                                                        newSet.delete(comment.id);
                                                        return newSet;
                                                    });
                                                }
                                            }}
                                            disabled={likingComments.has(comment.id)}
                                        >
                                            {likingComments.has(comment.id) ? (
                                                <ActivityIndicator size="small" color="#EF4444" />
                                            ) : (
                                                <Feather
                                                    name={likedComments.has(comment.id) ? 'heart' : 'heart'}
                                                    size={16}
                                                    color={likedComments.has(comment.id) ? '#EF4444' : '#9CA3AF'}
                                                    fill={likedComments.has(comment.id) ? '#EF4444' : 'transparent'}
                                                />
                                            )}
                                            <Text className={`text-xs font-semibold ${likedComments.has(comment.id) ? 'text-red-500' : 'text-gray-500'
                                                }`}>
                                                {comment.likes_count > 0 ? comment.likes_count : 'Thích'}
                                            </Text>
                                        </Pressable>

                                        <Pressable className="flex-row items-center gap-1.5 active:opacity-60">
                                            <Feather name="message-circle" size={16} color="#9CA3AF" />
                                            <Text className="text-xs font-semibold text-gray-500">
                                                Trả lời
                                            </Text>
                                        </Pressable>
                                    </View>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            ) : (
                <View className="py-12 items-center px-4">
                    <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
                        <Feather name="message-circle" size={36} color="#D1D5DB" />
                    </View>
                    <Text className="text-gray-600 text-base font-semibold mb-1">
                        Chưa có bình luận nào
                    </Text>
                    <Text className="text-gray-400 text-sm text-center">
                        Hãy là người đầu tiên chia sẻ suy nghĩ{'\n'}của bạn về bài học này!
                    </Text>
                </View>
            )}
        </View>
    );
};

export default CommentSection;
