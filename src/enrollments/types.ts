import { Learner, PaginationParams } from '@src/types';

export interface EnrollmentStatusResponse {
  enrollmentStatus: string,
}

export interface EnrolledLearner extends Learner {
  mode: string,
  isBetaTester: boolean,
}

export interface EnrollmentsParams extends PaginationParams {
  emailOrUsername: string,
  isBetaTester: string,
}

export interface UpdateEnrollmentsParams {
  identifier: string[],
  action: 'enroll' | 'unenroll',
  autoEnroll?: boolean,
  emailStudents?: boolean,
}

export interface UpdateBetaTestersParams {
  identifier: string[],
  action: 'add' | 'remove',
  autoEnroll?: boolean,
  emailStudents?: boolean,
}

/** One side of an enrollment change, as the platform reports it. */
export interface EnrollmentState {
  user?: boolean,
  enrollment?: boolean,
  allowed?: boolean,
  autoEnroll?: boolean,
}

export interface UpdateEnrollmentsResponse {
  results: {
    identifier: string,
    invalidIdentifier?: boolean,
    error?: boolean,
    before?: EnrollmentState,
    after?: EnrollmentState,
  }[],
}

export interface UpdateBetaTestersResponse {
  results: {
    identifier: string,
    userDoesNotExist: boolean,
    isActive: boolean | null,
    error?: boolean,
  }[],
}
