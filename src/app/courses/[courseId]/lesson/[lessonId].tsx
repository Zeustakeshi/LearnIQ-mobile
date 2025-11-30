import AISummaryTab from '@/components/lesson/AISummaryTab';
import ChatbotButton from '@/components/lesson/ChatbotButton';
import CommentSection from '@/components/lesson/CommentSection';
import LessonChatDrawer from '@/components/lesson/LessonChatDrawer';
import LessonInfoTab from '@/components/lesson/LessonInfoTab';
import LessonTabs, { TabType } from '@/components/lesson/LessonTabs';
import QuestionModal from '@/components/lesson/QuestionModal';
import SceenHeaderBack from '@/components/ui/SreenHeaderBack';
import AppWrapper from '@/components/wrapper/AppWrapper';
import { addComment, getLessonComments, getUserLikedComments, toggleCommentLike } from '@/utils/addComment';
import { getLessonDetail, LessonDetailData, LessonQuestion } from '@/utils/getLessonDetail';
import { updateStreak } from '@/utils/streakManager';
import { updateLessonReward, updateQuestionAttempt } from '@/utils/updateLessonReward';
import { useUser } from '@clerk/clerk-expo';
import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';

const LessonDetail = () => {
    const { courseId, lessonId } = useLocalSearchParams<{ courseId: string; lessonId: string }>();
    const router = useRouter();
    const { user } = useUser();
    const [loading, setLoading] = useState(true);
    const [lessonData, setLessonData] = useState<LessonDetailData | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState<LessonQuestion | null>(null);
    const [showQuestionModal, setShowQuestionModal] = useState(false);
    const [answeredQuestions, setAnsweredQuestions] = useState<Set<string>>(new Set());
    const [activeTab, setActiveTab] = useState<TabType>('info');
    const [commentsLoaded, setCommentsLoaded] = useState(false);
    const [loadingComments, setLoadingComments] = useState(false);
    const [likedComments, setLikedComments] = useState<Set<string>>(new Set());
    const [showChatDrawer, setShowChatDrawer] = useState(false);
    const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const streakUpdatedRef = useRef(false); // Đánh dấu đã update streak

    // Khởi tạo video player với expo-video
    const player = useVideoPlayer(lessonData?.video_url || '', (player: any) => {
        player.loop = false;
    });

    // Fetch lesson data (without comments initially)
    useEffect(() => {
        const fetchLessonDetail = async () => {
            if (!lessonId || !user?.id) {
                setLoading(false);
                return;
            }

            try {
                const data = await getLessonDetail(lessonId, user.id);
                setLessonData(data);

                // Reset flags khi chuyển bài học mới
                streakUpdatedRef.current = false;
                setCommentsLoaded(false);
            } catch (error) {
                console.error('Error fetching lesson detail:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLessonDetail();
    }, [lessonId, user?.id]);

    // Quản lý lifecycle của video player
    useEffect(() => {
        // Khi lessonId thay đổi, thay đổi source video và reset player
        if (lessonData?.video_url) {
            player.replace(lessonData.video_url);
            setAnsweredQuestions(new Set()); // Reset answered questions
        }

        // Cleanup: pause video khi component unmount hoặc chuyển bài
        return () => {
            try {
                // Kiểm tra player còn valid trước khi pause
                if (player && typeof player.pause === 'function') {
                    player.pause();
                }
                // Clear interval
                if (checkIntervalRef.current) {
                    clearInterval(checkIntervalRef.current);
                }
            } catch (error) {
                // Bỏ qua lỗi nếu player đã bị release
                console.log('Player already released');
            }
        };
    }, [lessonId, lessonData?.video_url]);

    // Check video time và hiển thị câu hỏi + update streak
    useEffect(() => {
        if (!lessonData || lessonData.questions.length === 0) return;

        // Check video time mỗi giây
        checkIntervalRef.current = setInterval(() => {
            try {
                const currentTime = Math.floor(player.currentTime);

                // Update streak khi xem video được 10 giây (chỉ 1 lần)
                if (currentTime >= 10 && !streakUpdatedRef.current && user?.id) {
                    streakUpdatedRef.current = true;
                    updateStreak(user.id).catch((err: any) => {
                        console.error('Error updating streak:', err);
                    });
                }

                // Tìm câu hỏi cần hiển thị
                const questionToShow = lessonData.questions.find(
                    (q) =>
                        q.trigger_time === currentTime &&
                        !answeredQuestions.has(q.id) &&
                        !showQuestionModal
                );

                if (questionToShow) {
                    // Pause video
                    player.pause();
                    // Hiển thị câu hỏi
                    setCurrentQuestion(questionToShow);
                    setShowQuestionModal(true);
                }
            } catch (error) {
                console.log('Error checking video time:', error);
            }
        }, 1000);

        return () => {
            if (checkIntervalRef.current) {
                clearInterval(checkIntervalRef.current);
            }
        };
    }, [lessonData, answeredQuestions, showQuestionModal, player]);

    const loadComments = async () => {
        if (!lessonData || !user?.id) return;

        setLoadingComments(true);
        try {
            const comments = await getLessonComments(lessonId as string);

            // Lấy danh sách comment đã like
            if (comments.length > 0) {
                const commentIds = comments.map(c => c.id);
                const liked = await getUserLikedComments(user.id, commentIds);
                setLikedComments(liked);
            }

            setLessonData(prev => prev ? ({
                ...prev,
                comments,
            }) : null);
            setCommentsLoaded(true);
        } catch (error) {
            console.error('Error loading comments:', error);
        } finally {
            setLoadingComments(false);
        }
    };

    const handleTabChange = (tab: TabType) => {
        setActiveTab(tab);
        if (tab === 'comments' && !commentsLoaded) {
            loadComments();
        }
    };

    const handleAnswerQuestion = async (answerId: string, isCorrect: boolean) => {
        if (!currentQuestion || !user?.id || !courseId || !lessonId) return;

        // Đánh dấu câu hỏi đã trả lời
        setAnsweredQuestions(prev => new Set(prev).add(currentQuestion.id));

        if (isCorrect) {
            // Cập nhật reward trong Firebase
            const success = await updateLessonReward(
                user.id,
                lessonId,
                courseId,
                currentQuestion.points
            );

            if (success) {
                // Refresh lesson data để cập nhật UI
                const updatedData = await getLessonDetail(lessonId, user.id);
                if (updatedData) {
                    setLessonData(updatedData);
                }
            }
        } else {
            // Chỉ cập nhật số câu hỏi đã trả lời
            await updateQuestionAttempt(user.id, lessonId);
        }

        // Đóng modal và resume video
        setShowQuestionModal(false);
        setCurrentQuestion(null);

        setTimeout(() => {
            try {
                player.play();
            } catch (error) {
                console.log('Error resuming video:', error);
            }
        }, 100);
    };

    const handleQuestionTimeout = async () => {
        if (!currentQuestion || !user?.id || !lessonId) return;

        // Đánh dấu câu hỏi đã trả lời
        setAnsweredQuestions(prev => new Set(prev).add(currentQuestion.id));

        // Cập nhật số câu hỏi đã trả lời
        await updateQuestionAttempt(user.id, lessonId);

        // Đóng modal và resume video
        setShowQuestionModal(false);
        setCurrentQuestion(null);

        setTimeout(() => {
            try {
                player.play();
            } catch (error) {
                console.log('Error resuming video:', error);
            }
        }, 100);
    };

    const handleNavigate = (targetLessonId: string) => {
        // Pause video trước khi chuyển bài
        try {
            if (player && typeof player.pause === 'function') {
                player.pause();
            }
        } catch (error) {
            console.log('Player already released');
        }

        router.push({
            pathname: '/courses/[courseId]/lesson/[lessonId]',
            params: {
                courseId,
                lessonId: targetLessonId,
            },
        });
    };

    const handleAddComment = async (comment: string) => {
        if (!user?.id || !lessonId) {
            Alert.alert('Lỗi', 'Không thể gửi bình luận');
            return;
        }

        const success = await addComment({
            lessonId,
            studentId: user.id,
            studentName: user.fullName || user.firstName || 'Học viên',
            studentAvatar: user.imageUrl || '',
            comment,
        });

        if (success) {
            // Reload comments
            const updatedComments = await getLessonComments(lessonId);
            if (lessonData) {
                setLessonData({
                    ...lessonData,
                    comments: updatedComments,
                });
            }
            Alert.alert('Thành công', 'Bình luận của bạn đã được gửi');
        } else {
            throw new Error('Failed to add comment');
        }
    };

    const handleLikeComment = async (commentId: string) => {
        if (!user?.id) {
            Alert.alert('Lỗi', 'Vui lòng đăng nhập để thích bình luận');
            return;
        }

        const result = await toggleCommentLike(commentId, user.id);

        if (result.success) {
            // Cập nhật UI
            setLikedComments(prev => {
                const newSet = new Set(prev);
                if (result.isLiked) {
                    newSet.add(commentId);
                } else {
                    newSet.delete(commentId);
                }
                return newSet;
            });

            // Cập nhật likes_count trong lessonData
            if (lessonData && lessonData.comments) {
                const updatedComments = lessonData.comments.map(comment => {
                    if (comment.id === commentId) {
                        return {
                            ...comment,
                            likes_count: result.isLiked
                                ? comment.likes_count + 1
                                : Math.max(0, comment.likes_count - 1)
                        };
                    }
                    return comment;
                });

                setLessonData({
                    ...lessonData,
                    comments: updatedComments,
                });
            }
        } else {
            throw new Error('Failed to toggle like');
        }
    };

    if (loading) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Bài học</SceenHeaderBack>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text className="mt-4 text-gray-500">Đang tải bài học...</Text>
                </View>
            </AppWrapper>
        );
    }

    if (!lessonData) {
        return (
            <AppWrapper className="pt-12">
                <SceenHeaderBack>Bài học</SceenHeaderBack>
                <View className="flex-1 items-center justify-center px-6">
                    <Text className="text-xl font-bold text-gray-700 text-center">
                        Không tìm thấy bài học
                    </Text>
                    <Text className="text-base text-gray-500 mt-2 text-center">
                        Bài học không tồn tại hoặc bạn chưa có quyền truy cập
                    </Text>
                </View>
            </AppWrapper>
        );
    }

    return (
        <AppWrapper className="pt-12">
            <SceenHeaderBack>Video bài học</SceenHeaderBack>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {/* Navigation Buttons */}
                <View className="flex-row gap-3 px-4 mt-4">
                    <Pressable
                        onPress={() => lessonData.previousLessonId && handleNavigate(lessonData.previousLessonId)}
                        disabled={!lessonData.previousLessonId}
                        className={`flex-1 py-3 rounded-xl flex-row items-center justify-center gap-2 ${lessonData.previousLessonId ? 'bg-blue-50' : 'bg-gray-100'
                            }`}
                    >
                        <Feather
                            name="arrow-left"
                            size={18}
                            color={lessonData.previousLessonId ? '#3B82F6' : '#9CA3AF'}
                        />
                        <Text
                            className={`font-semibold ${lessonData.previousLessonId ? 'text-blue-600' : 'text-gray-400'
                                }`}
                        >
                            Bài trước
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => lessonData.nextLessonId && handleNavigate(lessonData.nextLessonId)}
                        disabled={!lessonData.nextLessonId}
                        className={`flex-1 py-3 rounded-xl flex-row items-center justify-center gap-2 ${lessonData.nextLessonId ? 'bg-blue-50' : 'bg-gray-100'
                            }`}
                    >
                        <Text
                            className={`font-semibold ${lessonData.nextLessonId ? 'text-blue-600' : 'text-gray-400'
                                }`}
                        >
                            Bài sau
                        </Text>
                        <Feather
                            name="arrow-right"
                            size={18}
                            color={lessonData.nextLessonId ? '#3B82F6' : '#9CA3AF'}
                        />
                    </Pressable>
                </View>

                {/* Video Player */}
                <View className="px-4 mt-4">
                    <View className="bg-gray-800 rounded-2xl overflow-hidden" style={{ aspectRatio: 16 / 9 }}>
                        <VideoView
                            player={player}
                            style={{ width: '100%', height: '100%' }}
                            nativeControls
                            contentFit="contain"
                            allowsFullscreen
                            allowsPictureInPicture
                            allowsVideoFrameAnalysis
                        />
                    </View>
                </View>

                {/* Tab Navigation */}
                <LessonTabs
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                    commentCount={lessonData.comments?.length || 0}
                />

                {/* Tab Content */}
                {activeTab === 'info' && (
                    <LessonInfoTab
                        lessonData={lessonData}
                        onOpenAIExplain={() => handleTabChange('summary')}
                    />
                )}

                {activeTab === 'comments' && (
                    <CommentSection
                        comments={lessonData.comments || []}
                        onAddComment={handleAddComment}
                        onLikeComment={handleLikeComment}
                        likedComments={likedComments}
                        loading={loadingComments}
                    />
                )}

                {activeTab === 'summary' && user?.id && (
                    <AISummaryTab
                        lessonName={lessonData.name}
                        lessonDescription={lessonData.description}
                        userId={user.id}
                    />
                )}
            </ScrollView>

            {/* Question Modal */}
            {currentQuestion && (
                <QuestionModal
                    visible={showQuestionModal}
                    question={currentQuestion}
                    onAnswer={handleAnswerQuestion}
                    onTimeout={handleQuestionTimeout}
                />
            )}

            {/* Chatbot Button */}
            <ChatbotButton onPress={() => setShowChatDrawer(true)} />

            {/* Chat Drawer */}
            <LessonChatDrawer
                visible={showChatDrawer}
                onClose={() => setShowChatDrawer(false)}
                lessonName={lessonData.name}
                lessonDescription={lessonData.description}
            />
        </AppWrapper>
    );
};

export default LessonDetail;