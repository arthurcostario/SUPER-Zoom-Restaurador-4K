import React, { useState, useCallback, useEffect } from 'react';
import { enhanceImage } from './services/geminiService';
import { UploadIcon, DownloadIcon, SparklesIcon, XCircleIcon, ZoomInIcon, CloseIcon, CompareArrowsIcon } from './components/Icons';
import { Spinner } from './components/Spinner';

type OriginalImageState = {
  file: File;
  url: string;
};

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<OriginalImageState | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState<boolean>(false);
  const [sliderPosition, setSliderPosition] = useState(50);

  useEffect(() => {
    return () => {
      if (originalImage) {
        URL.revokeObjectURL(originalImage.url);
      }
    };
  }, [originalImage]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (originalImage) {
        URL.revokeObjectURL(originalImage.url);
      }
      setOriginalImage({
        file,
        url: URL.createObjectURL(file),
      });
      setEnhancedImage(null);
      setError(null);
    }
  };

  const handleEnhanceClick = useCallback(async () => {
    if (!originalImage) return;

    setIsLoading(true);
    setError(null);
    setEnhancedImage(null);

    try {
      const result = await enhanceImage(originalImage.file);
      setEnhancedImage(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImage]);

  const handleReset = () => {
    if (originalImage) {
      URL.revokeObjectURL(originalImage.url);
    }
    setOriginalImage(null);
    setEnhancedImage(null);
    setError(null);
    setIsLoading(false);
    setSliderPosition(50);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value));
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
          Super Zoom Restaurador 4K
        </h1>
        <p className="mt-4 max-w-3xl mx-auto text-lg text-slate-400">
          Dê vida nova às suas fotos. Faça o upload de uma imagem de baixa qualidade e deixe nossa IA restaurá-la para uma resolução 4K impressionante. Amplie, explore e surpreenda-se com os detalhes.
        </p>
      </header>

      <main className="w-full max-w-6xl flex flex-col items-center">
        {!originalImage ? (
          <div className="w-full max-w-lg">
            <label
              htmlFor="file-upload"
              className="relative block w-full h-64 border-2 border-dashed border-slate-600 rounded-lg p-12 text-center cursor-pointer hover:border-teal-400 transition-colors duration-300"
            >
              <div className="flex flex-col items-center justify-center h-full">
                <UploadIcon className="w-12 h-12 text-slate-500" />
                <span className="mt-2 block text-sm font-medium text-slate-400">
                  Fazer Upload da Imagem
                </span>
                <p className="text-xs text-slate-500">Arraste e solte ou clique aqui. PNG, JPG, WEBP até 10MB.</p>
              </div>
              <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/bmp" onChange={handleFileChange} />
            </label>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-4xl mb-6 relative select-none">
              <div className="relative w-full overflow-hidden rounded-lg shadow-2xl bg-slate-800/50">
                <img src={originalImage.url} alt="Original" className="block w-full h-auto" />
                
                {enhancedImage && (
                  <div className="absolute top-0 left-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`}}>
                    <img src={enhancedImage} alt="Aprimorada" className="block w-full h-auto absolute top-0 left-0" />
                  </div>
                )}
                
                {enhancedImage && (
                  <div className="absolute top-0 bottom-0 w-1.5 bg-white pointer-events-none" style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-slate-700 backdrop-blur-sm">
                      <CompareArrowsIcon className="w-6 h-6" />
                    </div>
                  </div>
                )}
                
                {enhancedImage && (
                  <input type="range" min="0" max="100" value={sliderPosition} onInput={handleSliderChange} className="absolute inset-0 w-full h-full cursor-ew-resize opacity-0" aria-label="Deslizador de comparação" />
                )}

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  {isLoading && (<div className="flex flex-col items-center text-center"><Spinner /><p className="mt-4 text-slate-300">Aprimorando sua imagem...</p></div>)}
                  {error && (<div className="flex flex-col items-center text-center text-red-400 bg-black/50 p-6 rounded-lg backdrop-blur-sm"><XCircleIcon className="w-12 h-12 mb-4"/><p className="font-semibold">Falha no Aprimoramento</p><p className="text-sm">{error}</p></div>)}
                </div>

                {enhancedImage && (
                  <button onClick={() => setIsZoomModalOpen(true)} className="absolute bottom-4 right-4 bg-black/50 text-white p-3 rounded-full hover:bg-black/75 transition-all duration-300 backdrop-blur-sm" title="Super Zoom"><ZoomInIcon className="w-6 h-6"/></button>
                )}
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4">
              <button onClick={handleEnhanceClick} disabled={isLoading || !!enhancedImage} className="flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition-colors duration-300 shadow-lg"><SparklesIcon className="w-5 h-5 mr-2" />{isLoading ? 'Aprimorando...' : 'Melhorar Imagem'}</button>
              {enhancedImage && (<a href={enhancedImage} download="restaurado-4k.png" className="flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-slate-900 bg-slate-200 hover:bg-white transition-colors duration-300 shadow-lg"><DownloadIcon className="w-5 h-5 mr-2" />Baixar em 4K</a>)}
              <button onClick={handleReset} className="px-6 py-3 border border-slate-600 text-base font-medium rounded-md text-slate-300 hover:bg-slate-700 transition-colors duration-300">Enviar Outra</button>
            </div>
          </div>
        )}
      </main>

      {isZoomModalOpen && enhancedImage && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 cursor-zoom-out" onClick={() => setIsZoomModalOpen(false)}>
          <img src={enhancedImage} alt="Imagem aprimorada em zoom" className="max-w-[95vw] max-h-[95vh] object-contain cursor-default" onClick={(e) => e.stopPropagation()}/>
          <button onClick={() => setIsZoomModalOpen(false)} className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors" aria-label="Fechar zoom"><CloseIcon className="w-8 h-8"/></button>
        </div>
      )}
    </div>
  );
};

export default App;
