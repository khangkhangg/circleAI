import { useState } from 'react';
import { t } from '@/features/circleai/i18n';

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
}

export const MAX_FILES = 5;
export const MAX_BYTES = 10 * 1024 * 1024;
export const FILE_TYPES = ['png', 'jpg', 'jpeg', 'pdf', 'txt', 'csv', 'log'];

/** Files for one form: each goes to the service as soon as it is chosen, and the ticket then names them by id. The service checks them again. */
export function useUploads(url: string) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const add = async (list: File[]) => {
    setError(null);
    setBusy(true);
    let have = files.length;
    for (const file of list) {
      const kind = file.name.split('.').pop()?.toLowerCase() ?? '';
      if (have >= MAX_FILES) setError(t('Up to {n} files.', { n: MAX_FILES }));
      else if (!FILE_TYPES.includes(kind)) setError(t('This file type is not allowed.'));
      else if (file.size > MAX_BYTES) setError(t('This file is over 10 MB.'));
      else {
        const response = await fetch(url, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-File-Name': encodeURIComponent(file.name) },
          body: file,
        }).catch(() => null);
        const data = (await response?.json().catch(() => null)) as (UploadedFile & { error?: string }) | null;
        if (response?.ok && data) {
          setFiles((old) => [...old, data]);
          have += 1;
        } else setError(data?.error ?? t('This file could not be sent.'));
      }
    }
    setBusy(false);
  };

  return { files, error, busy, add, remove: (id: string) => setFiles((old) => old.filter((file) => file.id !== id)) };
}
export type Uploads = ReturnType<typeof useUploads>;
