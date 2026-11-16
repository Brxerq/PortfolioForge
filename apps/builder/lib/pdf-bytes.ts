/** The largest CV the assets route takes. */
export const PDF_MAX_BYTES = 5_000_000;

/** A real PDF starts with `%PDF-`, whatever the file is called. The route stores it under a hash name. */
export const isPdf = (bytes: Uint8Array) =>
  bytes.length > 5 && bytes.length <= PDF_MAX_BYTES && String.fromCharCode(...bytes.subarray(0, 5)) === '%PDF-';
