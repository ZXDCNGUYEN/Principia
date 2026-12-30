import test from 'node:test';
import assert from 'node:assert/strict';
import { fitFiles, fitHistory, groupByDate, normalizeWorkspace, searchChats, sessionImages, speakable } from './chatWorkspace';
import { partialTutorMessage, upsertSessionInHistory, type ProblemSession } from './socraticEngine';

const chat = (id: string, updatedAt: string, extra: Partial<ProblemSession> = {}): ProblemSession => ({
  id, title: id, subject: 'physics', problemText: '', hintStyle: 'socratic', steps: [], activeStepIndex: 0, corePrinciple: '',
  formulaLatex: '', messages: [], scratchpad: '', isFinalSolved: false, updatedAt, ...extra,
});

test('normalizeWorkspace drops broken entries and caps sizes', () => {
  assert.deepEqual(normalizeWorkspace(null), { projects: [], saved: [], about: '' });
  const w = normalizeWorkspace({ projects: [{ id: 'p', name: 'Lý', files: [{ id: 'f', name: 'a.txt', text: 'x'.repeat(70_000) }, { id: 'g' }] }, { name: 'no id' }, 5], about: 7 });
  assert.equal(w.projects.length, 1);
  assert.equal(w.projects[0].files.length, 1);
  assert.equal(w.projects[0].files[0].text.length, 60_000);
  assert.equal(w.about, '');
});

test('groupByDate uses local calendar days', () => {
  const now = new Date(2026, 11, 30, 9, 0);
  const at = (d: number, h: number) => new Date(2026, 11, d, h).toISOString();
  const g = groupByDate([chat('a', at(30, 1)), chat('b', at(29, 23)), chat('c', at(24, 5)), chat('d', at(2, 5))], now);
  assert.deepEqual(g.map((x) => [x.group, x.items.map((s) => s.id).join()]), [['today', 'a'], ['yesterday', 'b'], ['week', 'c'], ['older', 'd']]);
});

test('searchChats ignores Vietnamese accents', () => {
  const list = [chat('Đạo hàm là gì', '2026-01-01'), chat('Quang học', '2026-01-01')];
  assert.deepEqual(searchChats(list, 'dao ham').map((s) => s.id), ['Đạo hàm là gì']);
  assert.equal(searchChats(list, '  ').length, 2);
});

test('fitHistory removes the oldest photos first and keeps text', () => {
  const img = 'data:image/png;base64,' + 'A'.repeat(5000);
  const list = [chat('new', '2026-02-02', { imageDataUrl: img }), chat('old', '2026-01-01', { imageDataUrl: img, problemText: 'giữ lại' })];
  assert.equal(fitHistory(list, 1e6), list);
  const cut = fitHistory(list, 7000);
  assert.deepEqual(cut.map((s) => sessionImages(s).length), [1, 0]);
  assert.equal(cut[1].problemText, 'giữ lại');
});

test('history trimming spares pinned and project chats', () => {
  const list = [chat('b', '2026-01-03'), chat('pin', '2026-01-02', { pinned: true }), chat('proj', '2026-01-01', { projectId: 'p' })];
  assert.deepEqual(upsertSessionInHistory(list, chat('a', '2026-01-04'), 3).map((s) => s.id), ['a', 'pin', 'proj']);
});

test('fitFiles keeps the newest file whole', () => {
  assert.deepEqual(fitFiles([{ name: '1', text: 'aaaa' }, { name: '2', text: 'bbb' }], 5).map((f) => f.text), ['aa', 'bbb']);
});

test('partialTutorMessage reads an unfinished JSON string', () => {
  assert.equal(partialTutorMessage('{"subject":"it"'), '');
  assert.equal(partialTutorMessage('{"tutorMessage": "Xin \\"ch\\u00e0o\\"\\nbạn $\\\\fr'), 'Xin "chào"\nbạn $\\fr');
  assert.equal(partialTutorMessage('{"tutorMessage":"a\\'), 'a');
  assert.equal(partialTutorMessage('{"tutorMessage":"a\\u00'), 'a');
  assert.equal(partialTutorMessage('{"tutorMessage":"xong","guidingQuestion":"b"'), 'xong');
});

test('speakable strips markdown and LaTeX commands', () => {
  assert.equal(speakable('### Kết quả\n**h** = $\\frac{a}{b}$'), 'Kết quả\nh = a / b');
});
