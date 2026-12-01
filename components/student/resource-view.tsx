"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { LevelResource } from "@/lib/admin/types";
import { learnerRequest } from "@/lib/learner/api";
import { CompletionSentinel } from "./completion-sentinel";

function safeUrl(url: string) {
  try { const parsed = new URL(url); return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : null; } catch { return null; }
}

const resourceLabels: Record<LevelResource["type"], string> = {
  text: "Read & learn", link: "Explore a link", file: "Learning file", voice: "Listen & learn", image: "Look & learn",
};

type ResourceViewProps = {
  resource: LevelResource;
  levelId: string;
  sectionId: string;
  index: number;
  completed: boolean;
  canComplete: boolean;
  onUpdate: (id: string, action: "complete" | "undo") => Promise<void>;
};

export function ResourceView({ resource, levelId, sectionId, index, completed, canComplete, onUpdate }: ResourceViewProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(resource.type === "voice" || resource.type === "image" || resource.type === "file");
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const lastAction = useRef<"complete" | "undo">("complete");
  const [paused, setPaused] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [linkOpened, setLinkOpened] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const path = `/api/learner/levels/${encodeURIComponent(levelId)}/sections/${encodeURIComponent(sectionId)}/resources/${encodeURIComponent(resource.id)}/access`;
  const stored = resource.type === "voice" || resource.type === "image" || resource.type === "file";
  const fileName = resource.type === "file" ? resource.fileName.toLowerCase() : "";
  const isPdf = resource.type === "file" && (resource.mimeType === "application/pdf" || fileName.endsWith(".pdf"));

  useEffect(() => {
    if (!stored) return;
    let cancelled = false;
    learnerRequest<{ url: string }>(path).then((result) => {
      if (!cancelled) setUrl(result.url);
    }).catch((requestError) => {
      if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Unable to load this resource.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [path, stored, attempt]);

  async function update(action: "complete" | "undo") {
    if (!canComplete || savingRef.current) return;
    savingRef.current = true;
    lastAction.current = action;
    if (action === "undo") setPaused(true);
    setSaveError("");
    setSaving(true);
    try { await onUpdate(resource.id, action); }
    catch (saveFailure) { setSaveError(saveFailure instanceof Error ? saveFailure.message : "Unable to save your progress."); }
    finally { savingRef.current = false; setSaving(false); }
  }

  function finish() {
    if (!completed && !paused) void update("complete");
  }

  const active = canComplete && !completed && !paused && !saving && !saveError;
  const link = resource.type === "link" ? safeUrl(resource.url) : null;
  return <article className="px-5 py-7 sm:px-8 sm:py-8">
    <div className="flex items-start gap-4">
      <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf4ff] text-sm font-bold text-brand">{String(index + 1).padStart(2, "0")}</span>
      <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand">{resourceLabels[resource.type]}</p><h3 className="mt-1 break-words text-lg font-bold leading-snug">{resource.title}</h3></div>
      <div className="shrink-0 text-right"><span className={`block text-xs font-bold ${completed ? "text-[#218574]" : "text-[#8492a5]"}`}>{saving ? "Saving..." : completed ? "Done" : "To do"}</span>{completed && canComplete && <button type="button" disabled={saving} onClick={() => void update("undo")} className="mt-2 text-xs font-bold text-brand underline disabled:opacity-50">Mark undone</button>}</div>
    </div>
    <div className="mt-5 sm:ml-[60px]">
      {resource.type === "text" && <><p className="whitespace-pre-wrap break-words text-sm leading-7 text-ink/70">{resource.content}</p><CompletionSentinel active={active} onVisible={finish} /></>}
      {resource.type === "link" && (link ? <div><a href={link} target="_blank" rel="noopener noreferrer" onClick={() => setLinkOpened(true)} className="inline-flex rounded-full bg-[#edf4ff] px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-[#dceaff]">Visit learning link <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>{linkOpened && !completed && canComplete && <button type="button" onClick={() => void finish()} disabled={saving || paused} className="ml-3 mt-3 text-sm font-bold text-brand underline disabled:opacity-50">I&apos;ve finished this link</button>}</div> : <p className="text-sm text-ink/60">This link is unavailable. Please let your teacher know.</p>)}
      {resource.type === "file" && isPdf && url && <div><iframe src={url} title={resource.title} className="h-[70vh] min-h-[400px] w-full rounded-xl border border-[#e4edfc] bg-[#f5f8ff]" /><p className="mt-3 text-xs leading-5 text-[#71829c]">When you&apos;ve read to the end, confirm below to unlock the next activity.</p><a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-bold text-brand underline">Open PDF in a new tab</a>{!completed && canComplete && <button type="button" onClick={() => void finish()} disabled={saving || paused} className="ml-4 mt-3 text-sm font-bold text-brand underline disabled:opacity-50">I&apos;ve finished this PDF</button>}</div>}
      {resource.type === "voice" && url && <><audio controls src={url} className="w-full" onEnded={finish} onError={() => { setUrl(null); setError("Audio unavailable. Please try again."); }} /><p className="mt-2 text-xs text-[#71829c]">Listen to the end to complete this resource.</p></>}
      {resource.type === "image" && url && <><Image src={url} alt={resource.title} width={1000} height={750} unoptimized className="h-auto max-h-[600px] w-full rounded-2xl bg-[#f5f8ff] object-contain" onLoad={() => setImageLoaded(true)} onError={() => { setUrl(null); setError("Image unavailable. Please try again."); }} />{imageLoaded && <CompletionSentinel active={active} onVisible={finish} />}</>}
      {resource.type === "file" && !isPdf && url && <div><p className="text-sm leading-6 text-ink/60">This file cannot be displayed here. Open it to review it.</p><a href={url} target="_blank" rel="noopener noreferrer" onClick={() => setLinkOpened(true)} className="mt-3 inline-block text-sm font-bold text-brand underline">Open {resource.fileName}<span className="sr-only"> (opens in a new tab)</span></a>{linkOpened && !completed && canComplete && <button type="button" onClick={() => void finish()} disabled={saving || paused} className="ml-3 mt-3 text-sm font-bold text-brand underline">I&apos;ve finished this file</button>}</div>}
      {loading && <p role="status" className="text-sm text-ink/55">Loading resource...</p>}
      {error && <div role="alert" className="mt-2 text-sm text-red-700"><p>{error}</p><button type="button" onClick={() => { setLoading(true); setError(""); setAttempt((current) => current + 1); }} className="mt-2 font-bold underline">Try again</button></div>}
      {paused && !completed && <button type="button" onClick={() => setPaused(false)} className="mt-3 block text-sm font-bold text-brand underline">Resume this activity</button>}
      {saveError && <div role="alert" className="mt-3 text-sm text-red-700"><p>{saveError}</p><button type="button" onClick={() => void update(lastAction.current)} className="mt-2 font-bold underline">Retry saving progress</button></div>}
    </div>
  </article>;
}
