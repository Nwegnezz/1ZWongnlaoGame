import { useEffect } from "react";
import { installRuntimeDiagnostics } from "../diagnostics/runtimeDiagnostics";

export function RuntimeDiagnostics() {
  useEffect(() => installRuntimeDiagnostics(), []);
  return null;
}
