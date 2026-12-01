"use client";

import { useEffect, useRef } from "react";

export function CompletionSentinel({ active, onVisible }: { active: boolean; onVisible: () => void }) {
  const sentinel = useRef<HTMLSpanElement>(null);
  const callback = useRef(onVisible);

  useEffect(() => { callback.current = onVisible; }, [onVisible]);
  useEffect(() => {
    if (!active || !sentinel.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) callback.current();
    }, { threshold: 1 });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [active]);

  return <span ref={sentinel} aria-hidden="true" className="block h-px w-full" />;
}
