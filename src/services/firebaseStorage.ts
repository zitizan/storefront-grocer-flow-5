import {
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type UploadTaskSnapshot,
} from 'firebase/storage';
import { auth, storage } from '../firebase';

export type StorageAssetFolder =
  | 'products'
  | 'categories'
  | 'banners'
  | 'branding'
  | 'platform'
  | 'studio';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function sanitizeSegment(raw: string, fallback: string): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}

function sanitizeFilename(rawName: string): string {
  const parts = rawName.trim().split('.');
  const ext = parts.length > 1 ? parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) : 'png';
  const base = sanitizeSegment(parts.join('.'), 'image').slice(0, 48);
  return `${base}.${ext || 'png'}`;
}

export interface StorageUploadOptions {
  storeKey?: string;
  folder: StorageAssetFolder;
  onProgress?: (percent: number) => void;
}

export interface StorageUploadResult {
  downloadUrl: string;
  storagePath: string;
  fileName: string;
  contentType: string;
  size: number;
}

export function formatFirebaseStorageError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  switch (code) {
    case 'storage/unauthorized':
      return 'Firebase Storage blocked this upload (Production Mode rules). Publish storage.rules in Firebase Console → Storage → Rules and sign in with a Firebase account.';
    case 'storage/unauthenticated':
      return 'Please sign in with Email/Password or Google first to upload files to Firebase Storage.';
    case 'storage/canceled':
      return 'File upload was cancelled.';
    case 'storage/quota-exceeded':
      return 'Firebase Storage quota exceeded. Please check your Firebase project storage limits.';
    case 'storage/retry-limit-exceeded':
      return 'Upload timed out due to network issues. Please try again.';
    case 'storage/invalid-checksum':
      return 'Uploaded file checksum mismatch. Please retry the upload.';
    default:
      if (err instanceof Error && err.message) {
        return err.message;
      }
      return 'Failed to upload image to Firebase Storage.';
  }
}

export async function uploadImageToFirebaseStorage(
  file: File,
  options: StorageUploadOptions,
): Promise<StorageUploadResult> {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPG, WebP, SVG, GIF) are supported.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image is too large. Maximum allowed size is 10 MB.');
  }
  if (!auth.currentUser) {
    throw new Error(
      'Sign in with Email/Password or Google first to upload images to Firebase Storage.',
    );
  }

  const safeStore = sanitizeSegment(options.storeKey || 'dailyessentials', 'store');
  const safeFolder = sanitizeSegment(options.folder, 'uploads');
  const safeName = sanitizeFilename(file.name || 'upload.png');
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `stores/${safeStore}/${safeFolder}/${uniquePrefix}-${safeName}`;
  const storageRef = ref(storage, storagePath);

  const metadata = {
    contentType: file.type,
    cacheControl: 'public, max-age=31536000',
    customMetadata: {
      uploadedByUid: auth.currentUser.uid,
      storeKey: safeStore,
      folder: safeFolder,
    },
  };

  try {
    const snapshot = await new Promise<UploadTaskSnapshot>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, file, metadata);
      task.on(
        'state_changed',
        (snap) => {
          if (options.onProgress && snap.totalBytes > 0) {
            options.onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
          }
        },
        (error) => reject(error),
        () => resolve(task.snapshot),
      );
    });

    const downloadUrl = await getDownloadURL(snapshot.ref);
    return {
      downloadUrl,
      storagePath,
      fileName: file.name,
      contentType: file.type,
      size: file.size,
    };
  } catch (err) {
    throw new Error(formatFirebaseStorageError(err));
  }
}

export async function uploadDataUrlToFirebaseStorage(
  dataUrl: string,
  fileName: string,
  options: StorageUploadOptions,
): Promise<StorageUploadResult> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const file = new File([blob], fileName, { type: blob.type || 'image/png' });
  return uploadImageToFirebaseStorage(file, options);
}
