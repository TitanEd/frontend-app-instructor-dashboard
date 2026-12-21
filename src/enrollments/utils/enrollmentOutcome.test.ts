import { enrollmentOutcome } from '@src/enrollments/utils/enrollmentOutcome';

describe('enrollmentOutcome', () => {
  it('sorts each person by what the platform did', () => {
    const outcome = enrollmentOutcome({
      results: [
        { identifier: 'new', before: { user: true, enrollment: false }, after: { user: true, enrollment: true } },
        { identifier: 'old', before: { user: true, enrollment: true }, after: { user: true, enrollment: true } },
        { identifier: 'later@example.com', before: { user: false, enrollment: false }, after: { user: false, enrollment: false, allowed: true } },
        { identifier: 'ghost', invalidIdentifier: true },
        { identifier: 'broken', error: true },
      ],
    });
    expect(outcome).toEqual({
      enrolled: ['new'],
      alreadyEnrolled: ['old'],
      pending: ['later@example.com'],
      invalid: ['ghost'],
      failed: ['broken'],
    });
  });

  it('never counts a person as enrolled when the answer does not say so', () => {
    expect(enrollmentOutcome({ results: [{ identifier: 'x', after: {} }] }).failed).toEqual(['x']);
    expect(enrollmentOutcome(undefined).enrolled).toEqual([]);
  });
});
