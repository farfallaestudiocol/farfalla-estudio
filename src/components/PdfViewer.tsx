import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

interface PdfViewerProps {
  /** Dirección del PDF (mismo dominio). */
  src: string;
  /** Imágenes de las páginas, por si el navegador no logra dibujar el PDF. */
  fallbackImages?: string[];
  /** Texto alternativo para lectores de pantalla. */
  label: string;
  /** Ancho máximo de cada página, en píxeles CSS. */
  maxWidth?: number;
}

/**
 * Visor de PDF dentro de la página. Dibuja cada página en un canvas con pdf.js, así funciona
 * igual en computador y celular (los navegadores móviles no muestran PDFs incrustados).
 * pdf.js se carga solo cuando se abre la página que lo usa.
 */
const PdfViewer = ({ src, label, fallbackImages, maxWidth = 860 }: PdfViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const tasks = useRef<RenderTask[]>([]);
  const [width, setWidth] = useState(0);

  // Carga del documento
  useEffect(() => {
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
        // El worker se empaqueta como .js (con ?worker): algunos servidores entregan los .mjs con un
        // tipo de archivo que el navegador rechaza y el visor fallaba solo en esos servidores.
        const PdfWorker = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker')).default;
        const task = pdfjs.getDocument({ url: src, worker: new pdfjs.PDFWorker({ port: new PdfWorker() as never }) });
        loaded = await task.promise;
        if (cancelled) {
          loaded.destroy();
          return;
        }
        setDoc(loaded);
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        console.error('Error loading PDF:', error);
        setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      loaded?.destroy();
    };
  }, [src]);

  // Ancho disponible (se recalcula al girar el celular o cambiar el tamaño de la ventana)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.min(el.clientWidth, maxWidth));
    measure();
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    });
    observer.observe(el);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [maxWidth]);

  const render = useCallback(async () => {
    if (!doc || !width) return;
    tasks.current.forEach((t) => t.cancel());
    tasks.current = [];
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const canvas = canvases.current[n - 1];
      if (!canvas) continue;
      const base = page.getViewport({ scale: 1 });
      const scale = width / base.width;
      const viewport = page.getViewport({ scale: scale * ratio });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const task = page.render({ canvasContext: ctx, viewport });
      tasks.current.push(task);
      try {
        await task.promise;
      } catch {
        /* render cancelado por un cambio de tamaño */
      }
    }
  }, [doc, width]);

  useEffect(() => {
    render();
    return () => tasks.current.forEach((t) => t.cancel());
  }, [render]);

  return (
    <div ref={containerRef} className="w-full" role="document" aria-label={label}>
      {status === 'loading' && (
        <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" /> Cargando el documento...
        </div>
      )}
      {status === 'error' && (fallbackImages?.length ? (
        <div className="flex flex-col items-center gap-6">
          {fallbackImages.map((img, i) => (
            <img
              key={img}
              src={img}
              alt={`${label}, página ${i + 1} de ${fallbackImages.length}`}
              style={{ maxWidth }}
              className="w-full rounded-lg border bg-white shadow-md"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No pudimos mostrar el documento aquí. Usa el botón «Descargar PDF» para verlo.
        </p>
      ))}
      {status === 'ready' && doc && (
        <div className="flex flex-col items-center gap-6">
          {Array.from({ length: doc.numPages }, (_, i) => (
            <canvas
              key={i}
              ref={(el) => { canvases.current[i] = el; }}
              className="rounded-lg border bg-white shadow-md max-w-full"
              aria-label={`${label}, página ${i + 1} de ${doc.numPages}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PdfViewer;
