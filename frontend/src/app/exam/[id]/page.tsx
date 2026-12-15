'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Lock } from 'lucide-react';
import ExamHeader from '@/components/exam/ExamHeader';
import ExamFixedAudioPlayer from '@/components/exam/ExamFixedAudioPlayer';
import { ExamWorkspace } from '@/components/exam/ExamWorkspace';
import { ExamModalsContainer } from '@/components/exam/ExamModalsContainer';
import { useExamRunner } from '@/hooks/useExamRunner';
import { useExamAudio } from '@/hooks/useExamAudio';
import BackendUnavailableNotice from '@/components/common/BackendUnavailableNotice';
import VipNotice from '@/components/vip/VipNotice';

export default function ExamRoomPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = params?.id ? String(params.id) : '1';
  const reviewAttemptIdParam = searchParams.get('review');

  const runner = useExamRunner(examId, reviewAttemptIdParam);
  const audio = useExamAudio(runner.currentQData, runner.examData);

  if (runner.loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 font-sans">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="text-sm font-medium text-slate-600">
          Đang tải đề thi và câu hỏi từ hệ thống...
        </span>
      </div>
    );
  }

  if (runner.vipRequired) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
        <div role="status" className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
          <Lock aria-hidden="true" className="mx-auto h-6 w-6 text-slate-500" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">Đề thi dành riêng cho VIP</h1>
          <p className="mt-2 text-sm text-slate-600">
            {runner.currentUser ? 'Gói VIP của bạn chưa có hiệu lực.' : 'Hãy đăng nhập tài khoản VIP để làm đề này.'}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/goi-vip" className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700">
              Xem gói VIP
            </Link>
            <Link href="/de-thi" className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Về danh sách đề
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!runner.examData) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
        <BackendUnavailableNotice showBackHome={true} />
      </div>
    );
  }

  const handleCloseResultModal = () => {
    runner.setShowResultModal(false);
    if (
      runner.examResult?.canViewAnswers ??
      runner.answeredCount * 100 >= runner.totalQuestions * 80
    ) {
      runner.setIsReviewMode(true);
    } else {
      router.push('/de-thi');
    }
  };

  const canViewAnswers = Boolean(
    runner.examResult?.canViewAnswers ??
      runner.answeredCount * 100 >= runner.totalQuestions * 80
  );

  return (
    <div className="bg-slate-50 text-slate-900 antialiased min-h-screen selection:bg-blue-100 selection:text-blue-950 font-sans">
      <ExamHeader
        examTitle={runner.examData?.title}
        timeRemaining={runner.timeRemaining}
        formatTime={runner.formatTime}
        isSubmitting={runner.isSubmitting}
        onSubmit={runner.handleSubmitExam}
        onExit={() => {
          if (runner.isReviewMode) {
            router.push('/de-thi');
          } else {
            runner.setShowExitDialog(true);
          }
        }}
        onResetExam={() => runner.setShowResetDialog(true)}
        answeredCount={runner.answeredCount}
        totalQuestions={runner.totalQuestions}
        isReviewMode={runner.isReviewMode}
        onOpenScoreModal={() => runner.setShowResultModal(true)}
        reviewScore={runner.examResult?.totalScore ?? runner.reviewDetails?.totalScore}
      />

      {audio.isListeningPart && audio.activeAudioUrl && (
        <ExamFixedAudioPlayer
          audioUrl={audio.activeAudioUrl}
          partNumber={runner.currentQData?.partNumber}
          partName={runner.currentQData?.partName}
        />
      )}

      <main
        className={`w-full ${
          audio.isListeningPart && audio.activeAudioUrl ? 'pt-36 sm:pt-28' : 'pt-20'
        } bg-slate-50 min-h-screen`}
      >
        {runner.isReviewMode && (
          <div className="mx-auto mb-3 max-w-7xl px-4 empty:hidden">
            <VipNotice review={runner.reviewDetails} />
          </div>
        )}
        <ExamWorkspace
          currentQData={runner.currentQData}
          currentQuestion={runner.currentQuestion}
          totalQuestions={runner.totalQuestions}
          currentOptions={runner.currentOptions}
          isFlagged={Boolean(runner.flaggedQuestions[runner.currentQuestion])}
          onToggleFlag={() => runner.toggleFlag(runner.currentQuestion)}
          selectedAnswer={runner.selectedAnswers[runner.currentQuestion]}
          onSelectAnswer={(ans) => runner.handleSelectAnswer(runner.currentQuestion, ans)}
          onPrevQuestion={runner.goToPrevQuestion}
          onNextQuestion={runner.goToNextQuestion}
          canGoPrev={runner.canGoPrev}
          canGoNext={runner.canGoNext}
          isReviewMode={runner.isReviewMode}
          correctOption={runner.currentReviewItem?.correctOption}
          explanation={runner.currentReviewItem?.explanation}
          transcript={runner.currentReviewItem?.transcript}
          answeredCount={runner.answeredCount}
          flaggedCount={runner.flaggedCount}
          selectedAnswers={runner.selectedAnswers}
          flaggedQuestions={runner.flaggedQuestions}
          onSelectQuestion={runner.setCurrentQuestion}
          matrixParts={runner.matrixParts}
          reviewAnswers={runner.reviewMap}
          correctCount={runner.examResult?.correctAnswers ?? runner.reviewDetails?.correctAnswers ?? 0}
          wrongCount={runner.examResult?.wrongAnswers ?? runner.reviewDetails?.wrongAnswers ?? 0}
          skippedCount={runner.examResult?.skippedAnswers ?? runner.reviewDetails?.skippedAnswers ?? 0}
        />
      </main>

      <ExamModalsContainer
        examResult={runner.examResult}
        showResultModal={runner.showResultModal}
        onCloseResultModal={handleCloseResultModal}
        onViewDetailedReview={
          canViewAnswers
            ? () => {
                runner.setShowResultModal(false);
                runner.setIsReviewMode(true);
              }
            : undefined
        }
        showExitDialog={runner.showExitDialog}
        onCloseExitDialog={() => runner.setShowExitDialog(false)}
        onSaveAndExit={() => {
          if (!runner.examResult) {
            runner.saveProgress();
          } else {
            try {
              localStorage.removeItem(runner.progressKey);
              localStorage.removeItem(`exam_progress_${examId}`);
            } catch {
              // noop
            }
          }
          router.push('/de-thi');
        }}
        onExitWithoutSaving={runner.handleExitWithoutSaving}
        showResetDialog={runner.showResetDialog}
        onCloseResetDialog={() => runner.setShowResetDialog(false)}
        onConfirmReset={runner.handleResetExam}
        timeRemaining={runner.timeRemaining}
        formatTime={runner.formatTime}
        answeredCount={runner.answeredCount}
        totalQuestions={runner.totalQuestions}
      />
    </div>
  );
}
