import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Link2, Share2 } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PdfViewer from '@/components/PdfViewer';
import { Button } from '@/components/ui/button';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/hooks/use-toast';

export const MARQUILLAS_PDF = '/docs/instrucciones-marquillas-termoadhesivas.pdf';
export const MARQUILLAS_PAGES = [1, 2].map((n) => `/docs/instrucciones-marquillas-pagina-${n}.webp`);
export const MARQUILLAS_PATH = '/marquillas';
const TITLE = 'Instrucciones de uso de marquillas termoadhesivas';

const STEPS = [
  'Antes de empezar, vacía por completo el agua de tu plancha.',
  'Aplana el área en que vas a posicionar tu marquilla, plánchala un poco para sacar la humedad de la prenda y pon tu marquilla.',
  'Pon una hoja de papel encerado sobre la marquilla para protegerla del calor, con el lado brillante hacia la marquilla.',
  'Pasa encima de tu marquilla la plancha haciendo presión a temperatura máxima por 40 a 60 segundos. Importante: no debe tener agua.',
  'Levanta el papel encerado cuando esté tibia la marquilla y revisa que esté bien adherida a tu prenda; si lo está, retira el protector superior que trae tu marquilla.',
];

/** Instrucciones de las marquillas: visor del PDF dentro de la página, con descarga y enlace para compartir. */
const MarquillasInstructions = () => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const url = `https://farfallaestudio.com.co${MARQUILLAS_PATH}`;

  useSeo({
    title: `${TITLE} | Farfalla Estudio`,
    description: 'Paso a paso para pegar tus marquillas termoadhesivas en la ropa y que duren más. Mira o descarga las instrucciones en PDF.',
    url,
  });

  const share = async () => {
    const link = `${window.location.origin}${MARQUILLAS_PATH}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: TITLE, url: link });
        return;
      }
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast({ title: 'Enlace copiado', description: link });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* el usuario canceló o el navegador no lo permite */
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-poppins font-bold text-farfalla-ink">{TITLE}</h1>
        <p className="text-muted-foreground mt-2">
          Sigue estos pasos para que tu marquilla quede bien pegada y dure más. Puedes verlas aquí o descargarlas.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="farfalla-btn-primary">
            <a href={MARQUILLAS_PDF} download="instrucciones-marquillas-farfalla.pdf">
              <Download className="h-4 w-4 mr-2" /> Descargar PDF
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={MARQUILLAS_PDF} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" /> Abrir en otra pestaña
            </a>
          </Button>
          <Button variant="outline" onClick={share}>
            {typeof navigator !== 'undefined' && 'share' in navigator ? <Share2 className="h-4 w-4 mr-2" /> : <Link2 className="h-4 w-4 mr-2" />}
            {copied ? 'Enlace copiado' : 'Compartir'}
          </Button>
        </div>

        <section className="mt-8" aria-label="Visor del documento">
          <PdfViewer src={MARQUILLAS_PDF} label={TITLE} fallbackImages={MARQUILLAS_PAGES} />
        </section>

        <section className="mt-12" aria-labelledby="pasos">
          <h2 id="pasos" className="text-xl font-poppins font-semibold text-farfalla-ink">Resumen paso a paso</h2>
          <ol className="mt-4 list-decimal pl-6 space-y-2 text-farfalla-ink">
            {STEPS.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <div className="mt-6 rounded-lg border bg-white p-4 text-sm space-y-1">
            <p>Las marquillas termoadhesivas se adhieren a las prendas con 10 o 15 segundos de calor, pero esto no quiere decir que estén bien puestas.</p>
            <p>Si se te desprenden en la primera lavada, quedaron mal puestas. Si te quedan completamente blancas en las primeras lavadas, quedaron mal puestas. Si pones menor temperatura en la plancha o no haces presión, van a durar menos.</p>
            <p className="font-medium pt-2">¿Qué debes esperar?</p>
            <p>Después de unos meses tus marquillas empiezan a perder vivacidad con el lavado progresivo y será momento de poner otra marquilla sobre la anterior. No siempre pierden el color: depende exclusivamente de su correcta postura.</p>
          </div>
        </section>

        <p className="mt-10 text-sm text-muted-foreground">
          ¿Dudas? Escríbenos por WhatsApp o mira <Link to="/productos" className="text-farfalla-teal hover:underline">todas nuestras creaciones</Link>.
        </p>
      </main>

      <Footer />
    </div>
  );
};

export default MarquillasInstructions;
