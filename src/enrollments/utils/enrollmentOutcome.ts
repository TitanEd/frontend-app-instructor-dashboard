import type { UpdateEnrollmentsResponse } from '@src/enrollments/types';

/** What an "Enroll Learners" request did, person by person. */
export interface EnrollmentOutcome {
  /** Enrolled now. */
  enrolled: string[],
  /** Were enrolled before the request. */
  alreadyEnrolled: string[],
  /** No usable account yet: they are enrolled when they create or activate it. */
  pending: string[],
  /** Not a username, and not a valid email address. */
  invalid: string[],
  /** The platform could not enroll them. */
  failed: string[],
}

export const enrollmentOutcome = (data?: UpdateEnrollmentsResponse): EnrollmentOutcome => {
  const outcome: EnrollmentOutcome = { enrolled: [], alreadyEnrolled: [], pending: [], invalid: [], failed: [] };
  (data?.results ?? []).forEach(({ identifier, invalidIdentifier, error, before, after }) => {
    if (invalidIdentifier) {
      outcome.invalid.push(identifier);
    } else if (error) {
      outcome.failed.push(identifier);
    } else if (before?.enrollment) {
      outcome.alreadyEnrolled.push(identifier);
    } else if (after?.enrollment) {
      outcome.enrolled.push(identifier);
    } else if (after?.allowed) {
      outcome.pending.push(identifier);
    } else {
      outcome.failed.push(identifier);
    }
  });
  return outcome;
};
