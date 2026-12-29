import fs from 'node:fs';

export interface JudgeTest { stdin: string; expectedOutput: string }
interface Slot { file: string; start: number; end: number }

const ENTRY = Buffer.from('{"id":');

/**
 * Hidden tests of the built-in problems (over 100 MB of JSON). Only the byte range of each problem is kept in memory;
 * the tests are read from disk when they are needed. Tests of admin-added problems are kept as given.
 */
export class TestStore {
  private slots = new Map<string, Slot>();
  private own = new Map<string, JudgeTest[]>();

  /** Each file is a JSON array of {"id": …, "tests": […]}. Quotes inside strings are escaped, so ENTRY only matches entries. */
  constructor(files: string[]) {
    for (const file of files) {
      const buf = fs.readFileSync(file);
      const starts: number[] = [];
      for (let i = buf.indexOf(ENTRY); i >= 0; i = buf.indexOf(ENTRY, i + 1)) starts.push(i);
      starts.forEach((start, k) => {
        const id = /^\{"id":\s*"([^"]+)"/.exec(buf.toString('utf-8', start, start + 200))?.[1];
        if (!id) throw new Error(`Bad test entry in ${file} at byte ${start}`);
        const end = buf.lastIndexOf('}', (starts[k + 1] ?? buf.length) - 1) + 1;
        this.slots.set(id, { file, start, end });
      });
    }
  }

  has(id: string): boolean { return !!this.own.get(id)?.length || this.slots.has(id); }

  get(id: string): JudgeTest[] {
    const own = this.own.get(id); if (own) return own;
    const slot = this.slots.get(id); if (!slot) return [];
    const buf = Buffer.alloc(slot.end - slot.start);
    const fd = fs.openSync(slot.file, 'r');
    try {
      let n = 0;
      while (n < buf.length) {
        const got = fs.readSync(fd, buf, n, buf.length - n, slot.start + n);
        if (!got) throw new Error(`Unexpected end of ${slot.file}`);
        n += got;
      }
    } finally { fs.closeSync(fd); }
    return (JSON.parse(buf.toString('utf-8')) as { tests: JudgeTest[] }).tests;
  }

  set(id: string, tests: JudgeTest[]) { this.own.set(id, tests); }
  delete(id: string) { this.own.delete(id); }
}
