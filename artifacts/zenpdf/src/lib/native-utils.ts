import { Capacitor } from '@capacitor/core';
import { downloadFile } from './pdf-utils';

/**
 * Convert Uint8Array to base64 in chunks to avoid call-stack overflow on large files.
 */
function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/** True when running inside a Capacitor native app (Android / iOS). */
export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

/** True when the browser supports Web Share API with files. */
export function canWebShare(): boolean {
  return typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
}

/**
 * Save a PDF to the device.
 *
 * Native  → writes to the app's Documents directory (no WRITE_EXTERNAL_STORAGE
 *            permission needed on Android 10+).
 * Browser → triggers the standard browser download.
 */
export async function savePDF(bytes: Uint8Array, filename: string): Promise<void> {
  if (isNative()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    await Filesystem.writeFile({
      path: filename,
      data: toBase64(bytes),
      directory: Directory.Documents,
      recursive: true,
    });
  } else {
    downloadFile(bytes, filename);
  }
}

/**
 * Share a PDF via the native share sheet or Web Share API.
 *
 * Native  → writes to the app cache, then opens the system share sheet.
 * Browser → uses Web Share API with a File object when available,
 *            otherwise falls back to browser download.
 */
export async function sharePDF(bytes: Uint8Array, filename: string): Promise<void> {
  if (isNative()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');

    const writeResult = await Filesystem.writeFile({
      path: `share_${Date.now()}_${filename}`,
      data: toBase64(bytes),
      directory: Directory.Cache,
      recursive: true,
    });

    await Share.share({
      title: 'ZenPDF',
      files: [writeResult.uri],
      dialogTitle: 'Share PDF',
    });
  } else {
    const buffer = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(buffer).set(bytes);
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const file = new File([blob], filename, { type: 'application/pdf' });

    if (canWebShare() && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: filename });
    } else {
      downloadFile(bytes, filename);
    }
  }
}
