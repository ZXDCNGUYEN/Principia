import { MAX_FILE_TEXT, type ChatFile } from './chatWorkspace';

export type FileProblem = 'type' | 'size' | 'read' | 'empty' | 'busy';
export class ChatFileError extends Error {
  constructor(public readonly problem: FileProblem) {
    super(problem);
  }
}

const TEXT_FILE = /\.(txt|md|csv|tsv|json|tex|c|cc|cpp|h|hpp|cs|java|py|js|ts|tsx|jsx|html|css|sql|xml|ya?ml|go|rs|rb|php|kt|swift|pas|r|m|sh|inp|out|ans)$/i;
export const FILE_ACCEPT =
  'image/*,.pdf,.docx,.txt,.md,.csv,.tsv,.json,.tex,.c,.cc,.cpp,.h,.hpp,.cs,.java,.py,.js,.ts,.html,.css,.sql,.pas,.go,.rs,.kt,.inp,.out,.ans';

const MAX_PDF = 8 * 1024 * 1024;
const MAX_DOCX = 20 * 1024 * 1024;
const MAX_TEXT = 2 * 1024 * 1024;

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Reads one entry of a zip file (a .docx is a zip). */
async function unzipEntry(buf: ArrayBuffer, wanted: string): Promise<string | null> {
  const view = new DataView(buf);
  let end = buf.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) return null;
  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0; n--) {
    if (view.getUint32(at, true) !== 0x02014b50) return null;
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLen = view.getUint16(at + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(buf, at + 46, nameLen));
    if (name === wanted) {
      const local = view.getUint32(at + 42, true);
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = new Blob([new Uint8Array(buf, start, size)]);
      if (method === 0) return data.text();
      const reader = data.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      // Stop early on a file that unpacks to something huge.
      const parts: BlobPart[] = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > 30 * 1024 * 1024) throw new ChatFileError('size');
        parts.push(value as Uint8Array<ArrayBuffer>);
      }
      return new Blob(parts).text();
    }
    at += 46 + nameLen + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return null;
}

async function readDocx(file: File): Promise<string> {
  const xml = await unzipEntry(await file.arrayBuffer(), 'word/document.xml');
  if (!xml) throw new ChatFileError('read');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const lines: string[] = [];
  for (const p of Array.from(doc.getElementsByTagName('w:p'))) {
    let line = '';
    // w:t is normal text and m:t the text of a Word equation.
    for (const el of Array.from(p.getElementsByTagName('*'))) {
      if (el.tagName === 'w:t' || el.tagName === 'm:t') line += el.textContent ?? '';
      else if (el.tagName === 'w:tab') line += '\t';
      else if (el.tagName === 'w:br') line += '\n';
    }
    lines.push(line);
  }
  return lines.join('\n');
}

async function readPdf(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^;,]*/, 'data:application/pdf'));
    r.onerror = () => reject(new ChatFileError('read'));
    r.readAsDataURL(file);
  });
  const res = await fetch('/api/ai/read-file', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dataUrl }) });
  const json = (await res.json().catch(() => ({}))) as { text?: string; code?: string };
  if (!res.ok || !json.text) throw new ChatFileError(json.code === 'EMPTY_FILE' ? 'empty' : res.status === 429 || res.status === 503 ? 'busy' : 'read');
  return json.text;
}

/** Reads the text of a PDF, Word, text or code file. */
export async function readChatFile(file: File): Promise<ChatFile> {
  const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const docx = /\.docx$/i.test(file.name);
  if (!pdf && !docx && !TEXT_FILE.test(file.name) && !file.type.startsWith('text/')) throw new ChatFileError('type');
  if (file.size > (pdf ? MAX_PDF : docx ? MAX_DOCX : MAX_TEXT)) throw new ChatFileError('size');
  let text: string;
  try {
    text = pdf ? await readPdf(file) : docx ? await readDocx(file) : await file.text();
  } catch (err) {
    throw err instanceof ChatFileError ? err : new ChatFileError('read');
  }
  text = text.replace(/\u0000/g, '').trim().slice(0, MAX_FILE_TEXT);
  if (!text) throw new ChatFileError('empty');
  return { id: newId('file'), name: file.name.slice(0, 200), text };
}
