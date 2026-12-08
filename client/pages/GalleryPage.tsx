import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { GalleryItem } from '../types';
import { API_BASE } from '../services/api';

interface Props {
  lang: 'hi' | 'en';
  onBack: () => void;
}

function getImageUrl(image: GalleryItem) {
  return image.image_url || '';
}

function getImageTitle(image: GalleryItem, lang: 'hi' | 'en') {
  return image.title || (lang === 'hi' ? image.titleHi : image.titleEn) || 'Gallery image';
}

export const GalleryPage: React.FC<Props> = ({ lang, onBack }) => {
  const [images, setImages] = useState<GalleryItem[]>([]);
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadGallery = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_BASE}/admin-dashboard/gallery`);
        const result: { success?: boolean; message?: string; data?: GalleryItem[] } =
          await response.json();
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || 'Unable to load gallery images');
        }
        if (!cancelled) setImages(result.data.filter((image) => getImageUrl(image)));
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load gallery images',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadGallery();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (images.length < 2 || carouselPaused || selectedImage) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveSlide((current) => (current + 1) % images.length);
      }
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [images.length, carouselPaused, selectedImage]);

  useEffect(() => {
    if (!selectedImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedImage(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedImage]);

  return (
    <section className="min-h-[65vh] bg-slate-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-white hover:text-amber-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'होम पर वापस जाएँ' : 'Back to home'}
        </button>

        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
              {lang === 'hi' ? 'परिषद् की झलकियाँ' : 'Moments from BSEDRC'}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              {lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}
            </h1>
            {!loading && !error && (
              <p className="mt-2 text-sm text-slate-500">
                {lang === 'hi'
                  ? `${images.length} तस्वीरें`
                  : `${images.length} ${images.length === 1 ? 'photo' : 'photos'}`}
              </p>
            )}
          </div>
          <Images className="mb-1 hidden h-9 w-9 text-amber-600 sm:block" />
        </div>

        {loading && (
          <div className="py-20 text-center text-sm font-medium text-slate-500">
            {lang === 'hi' ? 'तस्वीरें लोड हो रही हैं...' : 'Loading photos...'}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              {lang === 'hi' ? 'दोबारा कोशिश करें' : 'Try again'}
            </button>
          </div>
        )}

        {!loading && !error && images.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <Images className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-sm font-semibold text-slate-500">
              {lang === 'hi' ? 'अभी कोई तस्वीर उपलब्ध नहीं है।' : 'No photos are available yet.'}
            </p>
          </div>
        )}

        {!loading && !error && images.length > 0 && (
          <>
            <div
              className="relative mb-8 h-[min(65vh,34rem)] min-h-64 overflow-hidden rounded-2xl bg-slate-900 shadow-lg"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              onFocus={() => setCarouselPaused(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setCarouselPaused(false);
                }
              }}
              aria-label={lang === 'hi' ? 'चलती हुई फोटो गैलरी' : 'Auto-playing photo gallery'}
            >
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  aria-label={getImageTitle(image, lang)}
                  aria-hidden={index !== activeSlide}
                  tabIndex={index === activeSlide ? 0 : -1}
                  className={`absolute inset-0 h-full w-full transition-opacity duration-700 motion-reduce:transition-none ${
                    index === activeSlide ? 'z-10 opacity-100' : 'z-0 opacity-0'
                  }`}
                >
                  <img
                    src={getImageUrl(image)}
                    alt={getImageTitle(image, lang)}
                    loading={index === activeSlide ? 'eager' : 'lazy'}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 to-transparent px-5 pb-5 pt-16 sm:px-8 sm:pb-7">
                <p className="truncate text-lg font-bold text-white sm:text-2xl">
                  {getImageTitle(images[activeSlide], lang)}
                </p>
                {images[activeSlide].category && (
                  <p className="mt-1 text-sm text-white/75">{images[activeSlide].category}</p>
                )}
              </div>
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((activeSlide - 1 + images.length) % images.length)}
                    aria-label={lang === 'hi' ? 'पिछली तस्वीर' : 'Previous photo'}
                    className="absolute left-3 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white transition hover:bg-black/70 sm:left-5 sm:p-3"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSlide((activeSlide + 1) % images.length)}
                    aria-label={lang === 'hi' ? 'अगली तस्वीर' : 'Next photo'}
                    className="absolute right-3 top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white transition hover:bg-black/70 sm:right-5 sm:p-3"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <div className="absolute bottom-3 right-4 z-30 flex gap-1.5 sm:bottom-5 sm:right-8">
                    {images.map((image, index) => (
                      <button
                        key={image.id}
                        type="button"
                        onClick={() => setActiveSlide(index)}
                        aria-label={`${lang === 'hi' ? 'तस्वीर' : 'Photo'} ${index + 1}`}
                        aria-current={index === activeSlide}
                        className={`h-2 rounded-full transition-all ${
                          index === activeSlide ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <h2 className="mb-4 text-lg font-bold text-slate-800">
              {lang === 'hi' ? 'सभी तस्वीरें' : 'All photos'}
            </h2>
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
              {images.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <img
                    src={getImageUrl(image)}
                    alt={getImageTitle(image, lang)}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="block h-auto max-h-[30rem] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                  {(image.title || image.category) && (
                    <span className="block px-4 py-3">
                      {image.title && (
                        <span className="block truncate text-sm font-bold text-slate-800">
                          {image.title}
                        </span>
                      )}
                      {image.category && (
                        <span className="mt-1 block text-xs text-slate-500">
                          {image.category}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4"
          onClick={() => setSelectedImage(null)}
          role="presentation"
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
              className="absolute -right-2 -top-12 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-0"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={getImageUrl(selectedImage)}
              alt={getImageTitle(selectedImage, lang)}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] max-w-full rounded-xl object-contain"
            />
            <div className="mt-3 text-center">
              <p className="font-semibold text-white">{getImageTitle(selectedImage, lang)}</p>
              {selectedImage.category && (
                <p className="mt-1 text-sm text-slate-300">{selectedImage.category}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
