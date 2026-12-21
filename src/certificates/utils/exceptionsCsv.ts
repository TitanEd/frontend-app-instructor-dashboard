/** One row of the certificate exceptions file: the learner (username or e-mail) and an optional note. */
export interface ExceptionRow {
  learner: string,
  notes: string,
}

/** Raised when the file names no learner at all. */
export class EmptyExceptionsFileError extends Error {
  constructor() {
    super('The file names no learners');
    this.name = 'EmptyExceptionsFileError';
  }
}

/** Splits one CSV line into cells; a quoted cell may hold commas and doubled quotes. */
const cells = (line: string): string[] => {
  const out: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      out.push(cell);
      cell = '';
    } else {
      cell += ch;
    }
  }
  out.push(cell);
  return out.map((value) => value.trim());
};

/**
 * Reads the file the "Bulk" tab describes: the learner in the first field, an optional note in the second.
 * Blank lines are skipped; the same learner named twice is kept once (the first note wins).
 */
export const parseExceptionsCsv = (text: string): ExceptionRow[] => {
  const seen = new Set<string>();
  const rows: ExceptionRow[] = [];
  text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).forEach((line) => {
    if (!line.trim()) {
      return;
    }
    const [learner = '', notes = ''] = cells(line);
    const key = learner.toLowerCase();
    if (!learner || seen.has(key)) {
      return;
    }
    seen.add(key);
    rows.push({ learner, notes });
  });
  return rows;
};

/** The file's text (FileReader works in every browser the dashboard supports). */
export const readFileText = (file: Blob): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result ?? ''));
  reader.onerror = () => reject(reader.error);
  reader.readAsText(file);
});
