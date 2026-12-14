export interface ExamDTO {
  id: number;
  code: string;
  title: string;
  category?: string;
  durationMinutes: number;
  totalQuestions: number;
  audioFullUrl?: string;
  isPublished?: boolean;
  createdAt?: string;
  parts?: PartTakeDTO[];
}

export interface QuestionTakeDTO {
  id: number;
  questionNumber: number;
  content?: string;
  imageUrl?: string;
  audioUrl?: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

export interface QuestionGroupTakeDTO {
  id: number;
  title?: string;
  passageText?: string;
  imageUrl?: string;
  audioUrl?: string;
  questions: QuestionTakeDTO[];
}

export interface PartTakeDTO {
  id: number;
  partNumber: number;
  name: string;
  totalQuestions: number;
  groups?: QuestionGroupTakeDTO[];
  standaloneQuestions?: QuestionTakeDTO[];
}

export interface ExamTakeDTO {
  id: number;
  code: string;
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  audioFullUrl?: string;
  parts: PartTakeDTO[];
}

export interface CourseDTO {
  id: number;
  title: string;
  description?: string;
  price?: number;
  thumbnailUrl?: string;
}

export interface QuestionAnswerSubmissionDTO {
  questionId: number;
  selectedOption: 'A' | 'B' | 'C' | 'D';
  timeSpentSeconds?: number;
}

export interface ExamSubmissionDTO {
  timeSpentSeconds?: number;
  answers: QuestionAnswerSubmissionDTO[];
}

export interface ExamResultDTO {
  attemptId: number;
  examId?: number;
  examTitle?: string;
  status?: string;
  listeningScore: number;
  readingScore: number;
  totalScore: number;
  correctAnswers?: number;
  wrongAnswers?: number;
  skippedAnswers?: number;
  timeSpentSeconds?: number;
  completedAt?: string;
  canViewAnswers?: boolean;
}

export interface QuestionReviewDTO {
  questionId: number;
  questionNumber: number;
  partNumber: number;
  content?: string;
  imageUrl?: string;
  audioUrl?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  selectedOption?: string;
  correctOption?: string;
  isCorrect?: boolean;
  explanation?: string;
  transcript?: string;
  timeSpentSeconds?: number;
}

export interface PartScoreSummaryDTO {
  partNumber: number;
  partName: string;
  correctCount?: number;
  totalCount?: number;
  correctQuestions?: number;
  totalQuestions?: number;
  accuracyPercentage?: number;
}

export interface ExamReviewDTO {
  attemptId: number;
  examId?: number;
  examTitle?: string;
  userId?: string;
  status?: string;
  totalScore: number;
  listeningScore: number;
  readingScore: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedAnswers: number;
  timeSpentSeconds?: number;
  startedAt?: string;
  completedAt?: string;
  partSummaries?: PartScoreSummaryDTO[];
  questions?: QuestionReviewDTO[];
  canViewAnswers?: boolean;
}

export interface UserAccountDTO {
  id?: string;
  login: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  imageUrl?: string;
  authorities: string[];
}

/** Mirrors paymentservice CheckoutResponseDTO. */
export interface CheckoutResponseDTO {
  orderCode: string;
  paymentUrl: string;
  amount: number;
  expiresAt: string;
}

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'REFUNDED';

/** Mirrors paymentservice PaymentResultDTO; PENDING means VNPay's IPN has not been recorded yet. */
export interface PaymentResultDTO {
  orderCode: string;
  status: PaymentStatus;
  amount: number;
  planId?: number | null;
  paymentTime?: string | null;
}
