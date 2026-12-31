'use client';

import React, { useRef, useState } from 'react';
import { Download, KeyRound, Loader2, Lock, Play, Trash2, Upload, Users } from 'lucide-react';
import { FullPredictionReport, Locale, PredictionInput } from '@/lib/types';
import { decryptVault, encryptVault, VaultProfile } from '@/lib/vault';
import { runMasterPrediction } from '@/lib/engines/master';
import { computeSynastryVisual, SynastryVisual } from '@/lib/engines/synastryVisual';
import { RadarChart } from './SynastryPanel';

interface Props {
  input: PredictionInput;
  locale: Locale;
  vault: VaultProfile[];
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onImport: (profiles: VaultProfile[]) => void;
  onLoad: (p: VaultProfile) => void;
}

export function VaultPanel({ input, locale, vault, onAdd, onRemove, onImport, onLoad }: Props) {
  const zh = locale === 'zh-TW';
  const [name, setName] = useState(input.chineseName || input.englishName || '');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [importPass, setImportPass] = useState('');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [cmp, setCmp] = useState<{ vis: SynastryVisual; a: FullPredictionReport; b: FullPredictionReport } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const field = 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-[#d4af63]';

  const togglePick = (id: string) => {
    setCmp(null);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 2 ? [p[1], id] : [...p, id]));
  };

  const exportVault = async () => {
    if (vault.length === 0) return setMsg({ kind: 'err', text: zh ? '檔案庫是空的。' : 'Vault is empty.' });
    if (pass.length < 8) return setMsg({ kind: 'err', text: zh ? '密碼至少 8 個字元。' : 'Passphrase must be 8+ characters.' });
    if (pass !== pass2) return setMsg({ kind: 'err', text: zh ? '兩次輸入的密碼不一致。' : 'Passphrases do not match.' });
    setBusy(true);
    try {
      const text = await encryptVault(vault, pass);
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `Celestial-Oracle-Vault-${new Date().toISOString().slice(0, 10)}.covault`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 8000);
      setMsg({ kind: 'ok', text: zh ? `已用 AES-256 加密 ${vault.length} 份命盤並下載。請牢記密碼，忘記就無法還原。` : `Encrypted ${vault.length} profile(s) with AES-256 and downloaded. Remember the passphrase — it cannot be recovered.` });
      setPass('');
      setPass2('');
    } finally {
      setBusy(false);
    }
  };

  const importVault = async (file: File | undefined) => {
    if (!file) return;
    if (!importPass) return setMsg({ kind: 'err', text: zh ? '請先輸入解密密碼。' : 'Enter the passphrase first.' });
    setBusy(true);
    try {
      const profiles = await decryptVault(await file.text(), importPass);
      onImport(profiles);
      setMsg({ kind: 'ok', text: zh ? `已匯入 ${profiles.length} 份命盤。` : `Imported ${profiles.length} profile(s).` });
      setImportPass('');
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      setMsg({ kind: 'err', text: code === 'NOT_A_VAULT' ? (zh ? '這不是天機檔案庫檔案（.covault）。' : 'Not a Celestial Oracle vault file.') : zh ? '密碼錯誤或檔案已損毀。' : 'Wrong passphrase or corrupted file.' });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const compare = () => {
    const [pa, pb] = picked.map((id) => vault.find((v) => v.id === id)).filter((v): v is VaultProfile => !!v);
    if (!pa || !pb) return;
    setBusy(true);
    setTimeout(() => {
      try {
        const a = runMasterPrediction(pa.input);
        const b = runMasterPrediction({ ...pb.input, targetYear: pa.input.targetYear });
        setCmp({ vis: computeSynastryVisual(a, b, pa.name, pb.name), a, b });
      } finally {
        setBusy(false);
      }
    }, 40);
  };

  const facts = (r: FullPredictionReport) => [
    [zh ? '日主' : 'Day Master', `${r.bazi.dayMaster.stem}（${r.bazi.dayMaster.element}）`],
    [zh ? '太陽／月亮' : 'Sun / Moon', `${r.astrology.planets[0].sign[locale]} / ${r.astrology.planets[1].sign[locale]}`],
    [zh ? '人類圖' : 'Human Design', `${r.humanDesign.type[locale]} ${r.humanDesign.profile}`],
    [zh ? '生命靈數' : 'Life Path', String(r.numerology.lifePath)],
    [zh ? '瑪雅 Kin' : 'Mayan Kin', String(r.mayan.kin)],
  ];

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]"><Users className="h-4 w-4 text-[#f0d593]" />{zh ? '多人命盤檔案庫（記憶體暫存＋密碼加密匯出）' : 'Multi-profile Vault (RAM-only + encrypted export)'}</div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          {zh ? '這裡的資料只存在這個分頁的記憶體，關閉或按「銷毀」就會消失。要長期保存，請設定密碼匯出加密檔（AES-256-GCM，在你的裝置內加密），之後在任何裝置輸入同一密碼匯入。' : 'Profiles live only in this tab’s memory and vanish on close or Wipe. To keep them, export an encrypted file (AES-256-GCM, encrypted on-device) and re-import it anywhere with the same passphrase.'}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={zh ? '為目前表單的命盤命名（例：媽媽、阿明）' : 'Name the current profile (e.g. Mom)'} className={field} />
          <button type="button" onClick={() => { if (name.trim()) { onAdd(name.trim()); setName(''); setMsg({ kind: 'ok', text: zh ? '已加入檔案庫。' : 'Saved to the vault.' }); } }} disabled={!name.trim()} className="shrink-0 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2 text-xs font-bold text-[#060913] disabled:opacity-40">{zh ? '＋ 存入檔案庫' : '+ Save to vault'}</button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[#f8e7bc]">{zh ? `已存命盤（${vault.length}）` : `Profiles (${vault.length})`}</div>
          <button type="button" onClick={compare} disabled={picked.length !== 2 || busy} className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/12 px-3 py-1.5 text-xs font-bold text-[#f8e7bc] disabled:opacity-40">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Users className="h-3.5 w-3.5" />}
            {zh ? `比較勾選的 2 人（${picked.length}/2）` : `Compare 2 picked (${picked.length}/2)`}
          </button>
        </div>
        {vault.length === 0 && <div className="rounded-xl border border-dashed border-slate-700 p-5 text-center text-xs text-slate-500">{zh ? '尚無資料。先在上方把目前命盤存進來，或匯入加密檔。' : 'Empty. Save the current profile above or import an encrypted file.'}</div>}
        {vault.map((v) => (
          <div key={v.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 text-xs ${picked.includes(v.id) ? 'border-[#d4af63]/60 bg-[#d4af63]/8' : 'border-slate-800 bg-slate-950/70'}`}>
            <input type="checkbox" checked={picked.includes(v.id)} onChange={() => togglePick(v.id)} aria-label="pick" className="accent-[#d4af63]" />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-white">{v.name}</div>
              <div className="font-mono-astro text-[11px] text-slate-400">{v.input.birthDate} {v.input.birthTimeUnknown ? '' : v.input.birthTime} · {zh ? v.input.city.nameZh : v.input.city.nameEn} · {v.input.gender === 'male' ? '♂' : '♀'}</div>
            </div>
            <button type="button" onClick={() => onLoad(v)} className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-1.5 font-semibold text-slate-100 hover:border-[#d4af63]"><Play className="h-3 w-3" />{zh ? '載入並排盤' : 'Load & cast'}</button>
            <button type="button" onClick={() => { onRemove(v.id); setPicked((p) => p.filter((x) => x !== v.id)); setCmp(null); }} aria-label="delete" className="text-slate-500 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      {cmp && (
        <div className="glass-panel step-enter rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-[#f8e7bc]">{cmp.vis.aLabel} × {cmp.vis.bLabel}</div>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-200">{cmp.vis.verdict[locale]}</p>
            </div>
            <div className="font-mono-astro text-5xl font-bold gold-text-gradient">{cmp.vis.overall}</div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <RadarChart axes={cmp.vis.radar} locale={locale} />
            <div className="space-y-2 text-xs">
              {[cmp.a, cmp.b].map((r, i) => (
                <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="mb-1 font-bold text-[#f0d593]">{i === 0 ? cmp.vis.aLabel : cmp.vis.bLabel}</div>
                  {facts(r).map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-0.5"><span className="text-slate-400">{k}</span><span className="text-right text-slate-100">{v}</span></div>)}
                </div>
              ))}
              <p className="text-slate-300">{cmp.vis.baziRelation[locale]}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]"><Lock className="h-4 w-4 text-[#f0d593]" />{zh ? '加密匯出' : 'Encrypted export'}</div>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder={zh ? '設定密碼（至少 8 字元）' : 'Passphrase (8+ chars)'} className={field} autoComplete="new-password" />
          <input type="password" value={pass2} onChange={(e) => setPass2(e.target.value)} placeholder={zh ? '再輸入一次' : 'Repeat passphrase'} className={field} autoComplete="new-password" />
          <button type="button" onClick={exportVault} disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#f0d593] to-[#b88c3a] px-4 py-2 text-xs font-bold text-[#060913] disabled:opacity-50"><Download className="h-3.5 w-3.5" />{zh ? '下載 .covault 加密檔' : 'Download .covault'}</button>
        </div>
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#f8e7bc]"><KeyRound className="h-4 w-4 text-[#f0d593]" />{zh ? '匯入加密檔' : 'Import encrypted file'}</div>
          <input type="password" value={importPass} onChange={(e) => setImportPass(e.target.value)} placeholder={zh ? '輸入解密密碼' : 'Passphrase'} className={field} autoComplete="current-password" />
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d4af63]/50 bg-[#d4af63]/10 px-4 py-2 text-xs font-bold text-[#f0d593] hover:bg-[#d4af63]/20">
            <Upload className="h-3.5 w-3.5" />{zh ? '選擇 .covault 檔' : 'Choose .covault file'}
            <input ref={fileRef} type="file" accept=".covault,application/json" className="hidden" onChange={(e) => importVault(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      {msg && <div className={`rounded-xl border px-4 py-2.5 text-xs ${msg.kind === 'ok' ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-200' : 'border-rose-500/35 bg-rose-950/25 text-rose-200'}`}>{msg.text}</div>}
    </div>
  );
}
