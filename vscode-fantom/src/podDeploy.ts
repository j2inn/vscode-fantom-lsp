import * as fs from 'fs';
import * as path from 'path';

/** Outcome of installing the bundled language server pod into a Fantom installation. */
export type PodDeployResult =
  | { ok: true; action: 'deployed' | 'updated' | 'unchanged'; podName: string; targetPod: string }
  | { ok: false; reason: 'bundledMissing' | 'targetDirMissing' | 'copyFailed'; podName: string; detail: string };

/**
 * Installs the pod bundled with the extension into `<fanHome>/lib/fan`.
 * The current pod name wins over the legacy one when both are bundled. An
 * identical pod already there is left alone. Never throws.
 */
export function installBundledPod(
  bundledDir: string,
  fanHome: string,
  podName: string,
  legacyPodName: string,
): PodDeployResult {
  const useNew = fs.existsSync(path.join(bundledDir, podName));
  const name = useNew ? podName : legacyPodName;
  const bundledPod = path.join(bundledDir, name);
  const targetDir = path.join(fanHome, 'lib', 'fan');
  const targetPod = path.join(targetDir, name);

  if (!fs.existsSync(bundledPod)) {
    return { ok: false, reason: 'bundledMissing', podName: name, detail: `${path.join(bundledDir, podName)} or ${bundledPod}` };
  }
  if (!fs.existsSync(targetDir)) {
    return { ok: false, reason: 'targetDirMissing', podName: name, detail: targetDir };
  }
  const exists = fs.existsSync(targetPod);
  try {
    if (exists && fs.readFileSync(bundledPod).equals(fs.readFileSync(targetPod))) {
      return { ok: true, action: 'unchanged', podName: name, targetPod };
    }
    fs.copyFileSync(bundledPod, targetPod);
  } catch (e: any) {
    return { ok: false, reason: 'copyFailed', podName: name, detail: e?.message ?? String(e) };
  }
  return { ok: true, action: exists ? 'updated' : 'deployed', podName: name, targetPod };
}

/** True when `<fanHome>/lib/fan` already holds any of the given pod files. */
export function hasInstalledPod(fanHome: string, podFileNames: string[]): boolean {
  const podDir = path.join(fanHome, 'lib', 'fan');
  return podFileNames.some(n => fs.existsSync(path.join(podDir, n)));
}
