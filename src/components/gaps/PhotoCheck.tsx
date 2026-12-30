import React, { useRef, useState } from 'react';
import { Camera, Check, Loader2, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import { errText, useApi } from '../../community/shared';
import { useI18n } from '../../i18n/core';
import { prepareChatImage } from '../../utils/chatImage';
import { MathText } from '../MathText';
import { field, primary, secondary, smallBtn } from '../chat/ui';
import { skillName } from './shared';
import type { MapData, PhotoReport } from './types';

const KIND: Record<PhotoReport['kind'], [string, string]> = {
  concept: ['Hiểu sai kiến thức', 'Concept'], procedure: ['Sai cách làm', 'Method'], calculation: ['Tính nhầm', 'Calculation'], reading: ['Đọc nhầm đề', 'Misread'], none: ['Bài làm đúng', 'All right'],
};

/** Photo (or typed) working in, first wrong line out. */
export const PhotoForm: React.FC<{ onDone: (photo: PhotoReport, map: MapData) => void }> = ({ onDone }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const api = useApi();
  const [images, setImages] = useState<string[]>([]);
  const [problem, setProblem] = useState('');
  const [work, setWork] = useState('');
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const add = async (files: FileList | null) => {
    setError('');
    try {
      const next = await Promise.all([...(files ?? [])].slice(0, 4 - images.length).map(prepareChatImage));
      setImages((x) => [...x, ...next].slice(0, 4));
    } catch { setError(vi ? 'Không đọc được ảnh này. Bạn thử ảnh JPG hoặc PNG nhé.' : 'This picture could not be read. Try a JPG or PNG.'); }
  };
  const send = async () => {
    setBusy(true); setError('');
    try {
      const r = await api<{ photo: PhotoReport; map: MapData }>('/api/gap/photo', { body: { images, problem, work: typing ? work : '', lang } });
      setImages([]); setProblem(''); setWork('');
      onDone(r.photo, r.map);
    } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); }
  };
  return (
    <div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { void add(e.target.files); e.target.value = ''; }} />
      {typing ? (
        <textarea value={work} onChange={(e) => setWork(e.target.value)} rows={5} aria-label={vi ? 'Bài làm của bạn' : 'Your working'} placeholder={vi ? 'Gõ bài làm, mỗi bước một dòng' : 'Type your working, one step per line'} className={field} />
      ) : images.length === 0 ? (
        <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(e.dataTransfer.files); }}
          className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-sm text-slate-700 hover:border-blue-500 hover:bg-blue-50">
          <Camera className="h-7 w-7 text-blue-700" aria-hidden="true" />
          <span className="font-semibold">{vi ? 'Chụp hoặc chọn ảnh bài làm' : 'Take or choose a photo of your working'}</span>
          <span className="text-xs text-slate-500">{vi ? 'Tối đa 4 ảnh, chụp thẳng và đủ sáng. Che tên nếu bạn không muốn gửi.' : 'Up to 4 photos, straight and well lit.'}</span>
        </button>
      ) : (
        <div className="flex flex-wrap gap-2">
          {images.map((src, i) => (
            <span key={i} className="relative"><img src={src} alt={`${vi ? 'Ảnh' : 'Photo'} ${i + 1}`} className="h-24 w-20 rounded-lg border border-slate-200 object-cover" />
              <button type="button" onClick={() => setImages((x) => x.filter((_, j) => j !== i))} aria-label={vi ? 'Bỏ ảnh' : 'Remove'} className={`${smallBtn} absolute -right-2 -top-2 !h-6 !w-6 border border-slate-300 bg-white`}><X className="h-3.5 w-3.5" /></button></span>
          ))}
          {images.length < 4 && <button type="button" onClick={() => input.current?.click()} className="h-24 w-20 rounded-lg border-2 border-dashed border-slate-300 text-xs text-slate-600 hover:border-blue-500">{vi ? '+ Ảnh' : '+ Photo'}</button>}
        </div>
      )}
      <textarea value={problem} onChange={(e) => setProblem(e.target.value)} rows={2} aria-label={vi ? 'Đề bài' : 'Exercise'} placeholder={vi ? 'Đề bài (bỏ trống nếu đề đã có trong ảnh)' : 'The exercise (leave empty when it is in the photo)'} className={`${field} mt-3`} />
      {error && <p className="mt-2 text-sm text-rose-700" role="alert">{error}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void send()} disabled={busy || (typing ? work.trim().length < 3 : !images.length)} className={primary}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{busy ? (vi ? 'AI đang đọc bài làm…' : 'Reading…') : vi ? 'Tìm chỗ sai' : 'Find the mistake'}</button>
        <button type="button" onClick={() => setTyping((x) => !x)} disabled={busy} className="text-sm text-blue-700 hover:underline">{typing ? (vi ? 'Gửi ảnh thay vì gõ' : 'Send a photo instead') : vi ? 'Gõ bài làm thay vì chụp' : 'Type it instead'}</button>
      </div>
    </div>
  );
};

export const PhotoResult: React.FC<{ photo: PhotoReport; busy: boolean; onAgree: (agreed: boolean) => void; onProbe: (skill: string) => void; onAsk: (prompt: string) => void }> = ({ photo, busy, onAgree, onProbe, onAsk }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const wrong = photo.firstWrong >= 0;
  return (
    <div className="space-y-4">
      {photo.problem && <div><p className="text-xs font-semibold text-slate-500">{vi ? 'Đề bài AI đọc được' : 'Exercise as read'}</p><MathText text={photo.problem} rich className="text-sm text-slate-800" /></div>}
      <ol className="overflow-hidden rounded-xl border border-slate-200">
        {photo.lines.map((l, i) => {
          const first = i === photo.firstWrong;
          return (
            <li key={i} className={`flex gap-3 border-b border-slate-100 px-3 py-2 text-sm last:border-0 ${first ? 'bg-rose-50' : 'bg-white'}`}>
              <span className="w-5 shrink-0 pt-0.5 text-right text-xs text-slate-500">{i + 1}</span>
              <div className="min-w-0 flex-1 overflow-x-auto"><MathText text={l.text} rich className={first ? 'text-rose-950' : 'text-slate-900'} />{l.comment && <MathText text={l.comment} rich className="mt-1 text-xs text-slate-600" />}</div>
              {first ? <span className="inline-flex h-fit shrink-0 items-center gap-1 text-xs font-semibold text-rose-700"><X className="h-4 w-4" aria-hidden="true" />{vi ? 'Sai từ đây' : 'Wrong from here'}</span>
                : !l.ok ? <X className="h-4 w-4 shrink-0 text-rose-600" aria-label={vi ? 'Sai' : 'Wrong'} /> : <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-label={vi ? 'Đúng' : 'Right'} />}
            </li>
          );
        })}
      </ol>
      {wrong ? (
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-800">
          <p className="font-semibold text-slate-950">{KIND[photo.kind][vi ? 0 : 1]}{photo.suspect && <>: {skillName(photo.suspect, vi)}</>}</p>
          <MathText text={photo.reason} rich className="mt-1" />
          {photo.fix && <MathText text={`${vi ? '**Gợi ý sửa:** ' : '**Hint:** '}${photo.fix}`} rich className="mt-2" />}
          <div className="mt-3 flex flex-wrap gap-2">
            {photo.suspect && <button type="button" onClick={() => onProbe(photo.suspect!)} disabled={busy} className={primary}>{vi ? 'Tìm gốc của lỗi này' : 'Find the root of this'}</button>}
            <button type="button" onClick={() => onAsk(`${vi ? 'Mình làm bài này:' : 'I worked on this:'}\n${photo.problem}\n\n${vi ? 'và sai ở dòng:' : 'and went wrong at:'} ${photo.lines[photo.firstWrong].text}\n${photo.reason}\n\n${vi ? 'Giải thích giúp mình chỗ sai và cho mình một ví dụ tương tự.' : 'Please explain my mistake with a similar example.'}`)} className={secondary}>{vi ? 'Hỏi AI thêm' : 'Ask the AI'}</button>
          </div>
        </div>
      ) : <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-900">{vi ? 'AI không thấy dòng nào sai trong bài làm này.' : 'No wrong line was found.'}</p>}
      {photo.agreed === undefined ? (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <span>{vi ? 'AI nhận xét đúng không?' : 'Is this right?'}</span>
          <button type="button" disabled={busy} onClick={() => onAgree(true)} className={secondary}><ThumbsUp className="h-4 w-4" aria-hidden="true" />{vi ? 'Đúng' : 'Yes'}</button>
          <button type="button" disabled={busy} onClick={() => onAgree(false)} className={secondary}><ThumbsDown className="h-4 w-4" aria-hidden="true" />{vi ? 'AI đọc sai' : 'No'}</button>
          <span className="text-xs text-slate-500">{vi ? 'Nếu sai, kết quả này sẽ bị xoá khỏi bản đồ của bạn.' : 'A wrong reading is taken off your map.'}</span>
        </div>
      ) : <p className="text-xs text-slate-500">{photo.agreed ? (vi ? 'Bạn đã xác nhận nhận xét này đúng.' : 'You confirmed this.') : vi ? 'Bạn đã báo AI đọc sai, kết quả không được tính.' : 'Reported as wrong and not counted.'}</p>}
    </div>
  );
};
