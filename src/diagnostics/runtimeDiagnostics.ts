declare global {
  interface Window {
    __oneZDiagnosticsInstalled?: boolean;
  }
}

function safeText(value: unknown): string {
  let text: string;
  if (value instanceof Error) text = value.stack ?? `${value.name}: ${value.message}`;
  else if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") text = String(value);
  else if (value === null) text = "null";
  else text = Object.prototype.toString.call(value);

  return text
    .replace(/https?:\/\/[^\s)]+/gi, (match) => {
      try {
        const url = new URL(match);
        return url.origin + url.pathname;
      } catch {
        return "[url-redacted]";
      }
    })
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email-redacted]")
    .replace(/(token|secret|password|authorization)(\s*[:=]\s*)[^\s,;]+/gi, "$1$2[redacted]")
    .slice(0, 500);
}

function reportDiagnostic(event: string, detail?: unknown): void {
  console.info("[1Z diagnostics]", {
    event,
    detail: detail === undefined ? undefined : safeText(detail),
    time: new Date().toISOString()
  });
}

export function installRuntimeDiagnostics(): () => void {
  if (typeof window === "undefined" || window.__oneZDiagnosticsInstalled) return () => undefined;
  window.__oneZDiagnosticsInstalled = true;

  const originalWarn = console.warn.bind(console);
  const originalError = console.error.bind(console);
  console.warn = (...args: unknown[]) => {
    originalWarn(...args);
    reportDiagnostic("console.warn", args.map(safeText).join(" "));
  };
  console.error = (...args: unknown[]) => {
    originalError(...args);
    reportDiagnostic("console.error", args.map(safeText).join(" "));
  };

  const onRuntimeError = (event: ErrorEvent) => {
    const details = [
      `message=${event.message}`,
      `source=${event.filename || "[inline-or-unknown]"}`,
      `line=${event.lineno}`,
      `column=${event.colno}`,
      event.error instanceof Error ? `stack=${event.error.stack ?? ""}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    reportDiagnostic("runtime.error", details);
  };
  const onResourceError = (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    let resource = target.tagName.toLowerCase();
    if (target instanceof HTMLImageElement) resource = `img ${target.currentSrc || target.src}`;
    else if (target instanceof HTMLScriptElement) resource = `script ${target.src}`;
    else if (target instanceof HTMLLinkElement) resource = `link ${target.href}`;

    reportDiagnostic("resource.error", resource);
  };
  const onRejection = (event: PromiseRejectionEvent) => reportDiagnostic("promise.rejection", event.reason);
  const onOnline = () => reportDiagnostic("network.online");
  const onOffline = () => reportDiagnostic("network.offline");

  window.addEventListener("error", onRuntimeError);
  window.addEventListener("error", onResourceError, true);
  window.addEventListener("unhandledrejection", onRejection);
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);

  reportDiagnostic("diagnostics.ready", {
    mode: import.meta.env.MODE,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    online: navigator.onLine
  });

  return () => {
    console.warn = originalWarn;
    console.error = originalError;
    window.removeEventListener("error", onRuntimeError);
    window.removeEventListener("error", onResourceError, true);
    window.removeEventListener("unhandledrejection", onRejection);
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", onOffline);
    window.__oneZDiagnosticsInstalled = false;
  };
}
