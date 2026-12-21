import { IntlShape } from 'react-intl';
import messages from '@src/specialExams/messages';

/** One learner's outcome, as the allowance endpoints return it (HTTP 200 even when it failed). */
export interface AllowanceResult {
  identifier: string,
  examId?: number,
  success: boolean,
  error?: string,
}

export interface AllowanceResponse {
  results?: AllowanceResult[],
}

export const failedAllowances = (data?: AllowanceResponse | null): AllowanceResult[] => (
  (data?.results ?? []).filter((result) => !result.success)
);

// edx-proctoring's own wording for the two failures an instructor can cause from this form.
const UNKNOWN_LEARNER = /cannot find user|user not found|matching query does not exist/i;
const NOT_WHOLE_MINUTES = /non-negative integer/i;

const describeFailure = (intl: IntlShape, result: AllowanceResult) => {
  const learner = result.identifier;
  if (UNKNOWN_LEARNER.test(result.error ?? '')) {
    return intl.formatMessage(messages.allowanceUnknownLearner, { learner });
  }
  if (NOT_WHOLE_MINUTES.test(result.error ?? '')) {
    return intl.formatMessage(messages.allowanceWholeMinutes, { learner });
  }
  return `${learner}: ${result.error ?? intl.formatMessage(messages.allowanceUnknownError)}`;
};

/** The message for the learners whose allowance was not saved or removed, one line each. */
export const failureMessage = (intl: IntlShape, failures: AllowanceResult[], lead: { id: string, defaultMessage: string }) => {
  const lines = Array.from(new Set(failures.map((failure) => describeFailure(intl, failure))));
  return [intl.formatMessage(lead), ...lines.map((line) => `• ${line}`)].join('\n');
};
