/** Saves an object URL as a download and then releases it. */
export function saveFile(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Some browsers start reading the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
