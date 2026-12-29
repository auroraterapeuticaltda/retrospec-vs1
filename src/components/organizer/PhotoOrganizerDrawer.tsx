import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChapterConfig, PhotoItem } from '../../types/retrospective';

export const OPENING_TARGET_ID = 'abertura';

interface PhotoOrganizerDrawerProps {
  open: boolean;
  onClose: () => void;
  logoSrc: string;
  onChangeLogo: (nextLogo: string) => void;
  openingPlates: PhotoItem[];
  chapters: ChapterConfig[];
  onMovePhoto: (photoId: string, fromTargetId: string, toTargetId: string) => void;
  onReorderPhoto: (targetId: string, photoId: string, direction: 'up' | 'down') => void;
  onUpdateCaption: (targetId: string, photoId: string, caption: string) => void;
  onRemovePhoto: (targetId: string, photoId: string) => void;
  onAddPhotos: (targetId: string, newPhotos: PhotoItem[]) => void;
  onResetAll: () => void;
  storageNotice?: string | null;
}

/**
 * Redimensiona imagens adicionadas pelo celular para manter o app leve
 * e permitir persistência local no navegador (localStorage).
 */
async function readCompressedImage(file: File, maxDimension = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler arquivo.'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Formato inválido.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const largest = Math.max(img.width, img.height);
        if (largest <= maxDimension) {
          resolve(dataUrl);
          return;
        }
        const scale = maxDimension / largest;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function getPhotosForTarget(
  targetId: string,
  openingPlates: PhotoItem[],
  chapters: ChapterConfig[],
): PhotoItem[] {
  if (targetId === OPENING_TARGET_ID) return openingPlates;
  const chapter = chapters.find((ch) => ch.id === targetId);
  if (!chapter) return [];
  return chapter.photoGroups.flatMap((group) => group.photos);
}

export function PhotoOrganizerDrawer({
  open,
  onClose,
  logoSrc,
  onChangeLogo,
  openingPlates,
  chapters,
  onMovePhoto,
  onReorderPhoto,
  onUpdateCaption,
  onRemovePhoto,
  onAddPhotos,
  onResetAll,
  storageNotice,
}: PhotoOrganizerDrawerProps) {
  const [activeTargetId, setActiveTargetId] = useState<string>(chapters[0]?.id ?? OPENING_TARGET_ID);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const targetOptions = [
    { id: OPENING_TARGET_ID, label: 'Capa (Abertura)' },
    ...chapters.map((ch) => ({
      id: ch.id,
      label: `${ch.indexLabel} · ${ch.title}`,
    })),
  ];

  const activePhotos = getPhotosForTarget(activeTargetId, openingPlates, chapters);
  const activeChapter = chapters.find((ch) => ch.id === activeTargetId);
  const activeLabel =
    targetOptions.find((opt) => opt.id === activeTargetId)?.label ?? 'Capítulo';

  const handleUploadPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const items: PhotoItem[] = [];
      const baseIndex = activePhotos.length;
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const src = await readCompressedImage(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 32);
        items.push({
          id: `custom-${Date.now()}-${i}`,
          src,
          alt: cleanName || `Nova foto ${baseIndex + i + 1}`,
          caption: '',
          plateLabel: `${activeChapter?.indexLabel ?? 'Capa'}.${baseIndex + i + 1}`,
          aspect: '4:5',
          objectPosition: 'top',
          placeholderTone: activeChapter?.palette.accentSoft ?? '#F2E5D7',
        });
      }
      if (items.length > 0) {
        onAddPhotos(activeTargetId, items);
      }
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUploadLogo = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setBusy(true);
    try {
      const src = await readCompressedImage(file, 640);
      onChangeLogo(src);
    } finally {
      setBusy(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const buildExportJson = () => {
    const summary = {
      logoSrc: logoSrc ? (logoSrc.startsWith('data:') ? '[imagem-local-logo]' : logoSrc) : '',
      abertura: openingPlates.map((p) => ({
        id: p.id,
        plateLabel: p.plateLabel,
        caption: p.caption ?? '',
        src: p.src ? (p.src.startsWith('data:') ? '[nova-foto-local]' : p.src) : '',
      })),
      capitulos: chapters.map((ch) => ({
        id: ch.id,
        titulo: ch.title,
        fotos: ch.photoGroups.flatMap((g) =>
          g.photos.map((p) => ({
            id: p.id,
            plateLabel: p.plateLabel,
            caption: p.caption ?? '',
            src: p.src ? (p.src.startsWith('data:') ? '[nova-foto-local]' : p.src) : '',
            ...(p.instagramUrl ? { instagramUrl: p.instagramUrl } : {}),
          })),
        ),
      })),
    };
    return JSON.stringify(summary, null, 2);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(buildExportJson());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([buildExportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mapa-fotos-aurora-2026.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#1c1512]/55 p-2 sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Organizar fotos e logo"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88svh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-[#FFFDF9] text-[#2B2420] shadow-2xl"
          >
            {/* Cabeçalho */}
            <div className="flex items-center justify-between border-b border-[#2B2420]/10 px-4 py-3">
              <div>
                <h2 className="font-serif text-base text-[#2B2420]">Organizar fotos</h2>
                <p className="text-[11px] text-[#695C54]">
                  Mova, adicione ou edite legendas por capítulo.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar organizador"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5EFE6] text-[#2B2420]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Área rolável */}
            <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {/* Bloco da logo */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8F3EC] p-3">
                <div className="flex items-center gap-3">
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt="Logo atual"
                      className="h-11 w-11 rounded-full object-contain bg-white p-1"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-[#2B2420]/25 bg-white text-[9px] text-[#695C54]">
                      Logo
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-medium text-[#2B2420]">Logo da página</p>
                    <p className="text-[10.5px] text-[#695C54]">
                      {logoSrc ? 'Personalizada' : 'Usando marcador provisório'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadLogo(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={busy}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-white px-3 text-[11px] font-medium text-[#2B2420] shadow-xs"
                  >
                    <Upload className="h-3 w-3 text-[#E05A47]" />
                    <span>{logoSrc ? 'Trocar' : 'Enviar'}</span>
                  </button>
                  {logoSrc && (
                    <button
                      type="button"
                      onClick={() => onChangeLogo('')}
                      aria-label="Remover logo"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#695C54]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Seletor de capítulo + adicionar fotos */}
              <div className="space-y-2">
                <label
                  htmlFor="organizer-chapter-select"
                  className="block text-[11px] font-medium text-[#695C54]"
                >
                  Capítulo selecionado
                </label>
                <div className="flex gap-2">
                  <select
                    id="organizer-chapter-select"
                    value={activeTargetId}
                    onChange={(e) => setActiveTargetId(e.target.value)}
                    className="min-h-[42px] flex-1 rounded-xl border border-[#2B2420]/15 bg-white px-3 text-xs font-medium text-[#2B2420] outline-none focus:border-[#E05A47]"
                  >
                    {targetOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleUploadPhotos(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={busy}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#2B2420] px-3 text-[11px] font-medium text-white transition-opacity disabled:opacity-60"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{busy ? 'Lendo…' : 'Adicionar'}</span>
                  </button>
                </div>
              </div>

              {storageNotice && (
                <p className="rounded-xl bg-[#FFF3CD] px-3 py-2 text-[10.5px] leading-snug text-[#664D03]">
                  {storageNotice}
                </p>
              )}

              {/* Lista de fotos do capítulo */}
              <div className="space-y-2.5">
                <p className="text-[11px] text-[#695C54]">
                  {activePhotos.length} {activePhotos.length === 1 ? 'foto' : 'fotos'} em{' '}
                  <strong className="font-medium text-[#2B2420]">{activeLabel}</strong>
                </p>

                {activePhotos.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#2B2420]/20 py-8 text-center text-xs text-[#695C54]">
                    Nenhuma foto aqui ainda. Use “Adicionar” acima.
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {activePhotos.map((photo, index) => (
                      <li
                        key={photo.id}
                        className="flex gap-2.5 rounded-2xl border border-[#2B2420]/10 bg-white p-2.5"
                      >
                        {photo.src ? (
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            className="h-20 w-16 shrink-0 rounded-xl object-cover object-top"
                          />
                        ) : (
                          <div
                            className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl text-[9px] font-medium text-[#695C54]"
                            style={{ backgroundColor: photo.placeholderTone }}
                          >
                            {photo.instagramUrl ? 'Reel' : 'Vazio'}
                          </div>
                        )}

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-[10px] font-medium text-[#695C54]">
                              {photo.plateLabel}
                            </span>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => onReorderPhoto(activeTargetId, photo.id, 'up')}
                                aria-label="Mover para cima"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5EFE6] text-[#2B2420] disabled:opacity-30"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={index === activePhotos.length - 1}
                                onClick={() => onReorderPhoto(activeTargetId, photo.id, 'down')}
                                aria-label="Mover para baixo"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5EFE6] text-[#2B2420] disabled:opacity-30"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemovePhoto(activeTargetId, photo.id)}
                                aria-label="Remover foto"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FCE8E6] text-[#A91F29]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={photo.caption ?? ''}
                            placeholder="Legenda opcional…"
                            onChange={(e) =>
                              onUpdateCaption(activeTargetId, photo.id, e.target.value)
                            }
                            className="w-full rounded-lg border border-[#2B2420]/12 bg-[#FAF7F2] px-2 py-1 text-[11px] text-[#2B2420] outline-none focus:border-[#E05A47]"
                          />

                          <select
                            aria-label="Mover foto para capítulo"
                            value={activeTargetId}
                            onChange={(e) =>
                              onMovePhoto(photo.id, activeTargetId, e.target.value)
                            }
                            className="w-full rounded-lg border border-[#2B2420]/12 bg-white px-2 py-1 text-[10.5px] text-[#52453C] outline-none focus:border-[#E05A47]"
                          >
                            {targetOptions.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                Mover para: {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Rodapé com exportação e restauração */}
            <div className="flex items-center justify-between gap-2 border-t border-[#2B2420]/10 bg-[#FAF7F2] px-4 py-3 pb-safe">
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-medium text-[#695C54] hover:text-[#2B2420]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Padrão</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-white px-3 text-[11px] font-medium text-[#2B2420] shadow-xs"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#256944]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? 'Copiado' : 'Copiar mapa'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#2B2420] px-3 text-[11px] font-medium text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>JSON</span>
                </button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
