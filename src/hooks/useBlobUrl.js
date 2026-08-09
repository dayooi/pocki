import { useEffect, useState } from 'react';

/**
 * Object URL for a Blob, revoked when the blob changes or the component
 * unmounts. Stickers are held as Blobs in IndexedDB, and long-lived lists of
 * them leak fast without this.
 */
export default function useBlobUrl(blob) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return url;
}
