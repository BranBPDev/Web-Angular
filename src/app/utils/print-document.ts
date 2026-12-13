/**
 * Imprime un documento (PDF) sin salir de la página. Se descarga primero para que el navegador lo trate como propio,
 * incluso si está en otro origen. Si no se puede, se abre en otra pestaña.
 */
export async function printDocument(url: string): Promise<void> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('descarga');
    const blobUrl = URL.createObjectURL(await response.blob());

    const frame = document.createElement('iframe');
    frame.className = 'print-frame';
    frame.setAttribute('aria-hidden', 'true');
    frame.src = blobUrl;
    frame.onload = () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        window.open(blobUrl, '_blank', 'noopener');
      }
      setTimeout(() => {
        frame.remove();
        URL.revokeObjectURL(blobUrl);
      }, 60_000);
    };
    document.body.appendChild(frame);
  } catch {
    window.open(url, '_blank', 'noopener');
  }
}
