"use client";

import { Fragment, useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { startDemo } from "./demo";

export function Prototype() {
  const [view, setView] = useState({});

  useEffect(() => {
    let mounted = true;
    let stopDemo;

    queueMicrotask(() => {
      if (!mounted) return;
      stopDemo = startDemo((patch) => {
        if (mounted) flushSync(() => setView((previous) => ({ ...previous, ...patch })));
      });
    });

    return () => {
      mounted = false;
      stopDemo?.();
    };
  }, []);

  return (
    <div id="app">
      <Fragment key={view.revision}>{view.screen ?? <main>Loading prototype…</main>}</Fragment>
      {view.modal}
      {view.popover}
      {view.toast}
      {view.bulk && createPortal(view.bulk.content, view.bulk.target, view.bulk.content.key)}
    </div>
  );
}
