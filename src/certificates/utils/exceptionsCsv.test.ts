import { parseExceptionsCsv } from '@src/certificates/utils/exceptionsCsv';

describe('parseExceptionsCsv', () => {
  it('reads the learner and the optional note of each line', () => {
    expect(parseExceptionsCsv('qa_l3,Medical leave\r\nqa_hindi\n')).toEqual([
      { learner: 'qa_l3', notes: 'Medical leave' },
      { learner: 'qa_hindi', notes: '' },
    ]);
  });

  it('keeps commas and quotes inside a quoted note', () => {
    expect(parseExceptionsCsv('a@example.com,"Late, but ""approved"""')).toEqual([
      { learner: 'a@example.com', notes: 'Late, but "approved"' },
    ]);
  });

  it('skips blank lines, a byte-order mark and repeated learners', () => {
    expect(parseExceptionsCsv('\uFEFFuser1,first\n\n  \nUSER1,second\nuser2,x')).toEqual([
      { learner: 'user1', notes: 'first' },
      { learner: 'user2', notes: 'x' },
    ]);
  });

  it('reads names in any script', () => {
    expect(parseExceptionsCsv('राहुल_शर्मा,छूट')).toEqual([{ learner: 'राहुल_शर्मा', notes: 'छूट' }]);
  });
});
