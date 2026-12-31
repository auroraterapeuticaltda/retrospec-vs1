import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { MediaLightbox } from './components/media/MediaLightbox';
import { Preloader } from './components/motion/Preloader';
import { ChapterNavigator } from './components/navigation/ChapterNavigator';
import {
  OPENING_TARGET_ID,
  PhotoOrganizerDrawer,
} from './components/organizer/PhotoOrganizerDrawer';
import { ChapterSection } from './components/sections/ChapterSection';
import { ClosingStage } from './components/sections/ClosingStage';
import { OpeningStage } from './components/sections/OpeningStage';
import { CHAPTERS_DATA, CLOSING_DATA, OPENING_DATA } from './data/chapters';
import type { ChapterConfig, PhotoItem } from './types/retrospective';

const STORAGE_KEY = 'aurora-2026-layout-v15';

interface SavedLayoutState {
  logoSrc: string;
  openingPlates: PhotoItem[];
  chaptersPhotos: Record<string, PhotoItem[]>;
}

function applyPhotosToChapters(
  baseChapters: ChapterConfig[],
  chaptersPhotos: Record<string, PhotoItem[]>,
): ChapterConfig[] {
  return baseChapters.map((chapter) => {
    const savedList = chaptersPhotos[chapter.id];
    if (!savedList) return chapter;

    // Se houver apenas 1 grupo, substitui direto; se houver mais de 1, distribui
    // preservando o primeiro grupo com a estrutura de destaque quando possível.
    if (chapter.photoGroups.length <= 1) {
      return {
        ...chapter,
        photoGroups: chapter.photoGroups.map((group) => ({
          ...group,
          photos: savedList,
        })),
      };
    }

    const firstCount = chapter.photoGroups[0].photos.length;
    const firstSlice = savedList.slice(0, Math.max(1, firstCount));
    const restSlice = savedList.slice(Math.max(1, firstCount));

    return {
      ...chapter,
      photoGroups: chapter.photoGroups.map((group, idx) => {
        if (idx === 0) return { ...group, photos: firstSlice };
        if (idx === 1) return { ...group, photos: restSlice };
        return { ...group, photos: [] };
      }),
    };
  });
}

function getDefaultChaptersPhotos(): Record<string, PhotoItem[]> {
  const map: Record<string, PhotoItem[]> = {};
  for (const ch of CHAPTERS_DATA) {
    map[ch.id] = ch.photoGroups.flatMap((g) => g.photos);
  }
  return map;
}

function loadSavedState(): SavedLayoutState {
  const fallback: SavedLayoutState = {
    logoSrc: OPENING_DATA.logoSrc ?? '',
    openingPlates: OPENING_DATA.featuredPlates,
    chaptersPhotos: getDefaultChaptersPhotos(),
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedLayoutState>;
    return {
      logoSrc: typeof parsed.logoSrc === 'string' ? parsed.logoSrc : fallback.logoSrc,
      openingPlates: Array.isArray(parsed.openingPlates)
        ? parsed.openingPlates
        : fallback.openingPlates,
      chaptersPhotos:
        parsed.chaptersPhotos && typeof parsed.chaptersPhotos === 'object'
          ? { ...fallback.chaptersPhotos, ...parsed.chaptersPhotos }
          : fallback.chaptersPhotos,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const canEdit = useMemo(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('editar') === '1',
    [],
  );

  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);

  const [layoutState, setLayoutState] = useState<SavedLayoutState>(() => loadSavedState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layoutState));
      setStorageNotice(null);
    } catch {
      setStorageNotice(
        'Muitas fotos locais para o cache do navegador. Elas aparecem agora, mas use “JSON” para guardar o mapa.',
      );
    }
  }, [layoutState]);

  const chapters = useMemo(
    () => applyPhotosToChapters(CHAPTERS_DATA, layoutState.chaptersPhotos),
    [layoutState.chaptersPhotos],
  );

  const openingData = useMemo(
    () => ({
      ...OPENING_DATA,
      logoSrc: layoutState.logoSrc,
      featuredPlates: layoutState.openingPlates,
    }),
    [layoutState.logoSrc, layoutState.openingPlates],
  );

  const allPhotos = useMemo(() => {
    const chapterPhotos = chapters.flatMap((chapter) =>
      chapter.photoGroups.flatMap((group) => group.photos),
    );
    return [...openingData.featuredPlates, ...chapterPhotos];
  }, [openingData.featuredPlates, chapters]);

  const handleChangeLogo = useCallback((nextLogo: string) => {
    setLayoutState((prev) => ({ ...prev, logoSrc: nextLogo }));
  }, []);

  const handleMovePhoto = useCallback(
    (photoId: string, fromTargetId: string, toTargetId: string) => {
      if (fromTargetId === toTargetId) return;
      setLayoutState((prev) => {
        const fromList =
          fromTargetId === OPENING_TARGET_ID
            ? [...prev.openingPlates]
            : [...(prev.chaptersPhotos[fromTargetId] ?? [])];
        const idx = fromList.findIndex((p) => p.id === photoId);
        if (idx === -1) return prev;

        const [moved] = fromList.splice(idx, 1);

        if (toTargetId === OPENING_TARGET_ID) {
          return {
            ...prev,
            openingPlates: [...prev.openingPlates, moved],
            chaptersPhotos: {
              ...prev.chaptersPhotos,
              [fromTargetId]: fromList,
            },
          };
        }

        const toList = [...(prev.chaptersPhotos[toTargetId] ?? []), moved];
        return {
          ...prev,
          openingPlates: fromTargetId === OPENING_TARGET_ID ? fromList : prev.openingPlates,
          chaptersPhotos: {
            ...prev.chaptersPhotos,
            ...(fromTargetId === OPENING_TARGET_ID ? {} : { [fromTargetId]: fromList }),
            [toTargetId]: toList,
          },
        };
      });
    },
    [],
  );

  const handleReorderPhoto = useCallback(
    (targetId: string, photoId: string, direction: 'up' | 'down') => {
      setLayoutState((prev) => {
        const list =
          targetId === OPENING_TARGET_ID
            ? [...prev.openingPlates]
            : [...(prev.chaptersPhotos[targetId] ?? [])];
        const idx = list.findIndex((p) => p.id === photoId);
        if (idx === -1) return prev;
        const swapWith = direction === 'up' ? idx - 1 : idx + 1;
        if (swapWith < 0 || swapWith >= list.length) return prev;

        const next = [...list];
        [next[idx], next[swapWith]] = [next[swapWith], next[idx]];

        if (targetId === OPENING_TARGET_ID) {
          return { ...prev, openingPlates: next };
        }
        return {
          ...prev,
          chaptersPhotos: { ...prev.chaptersPhotos, [targetId]: next },
        };
      });
    },
    [],
  );

  const handleUpdateCaption = useCallback(
    (targetId: string, photoId: string, caption: string) => {
      setLayoutState((prev) => {
        const update = (list: PhotoItem[]) =>
          list.map((p) => (p.id === photoId ? { ...p, caption } : p));

        if (targetId === OPENING_TARGET_ID) {
          return { ...prev, openingPlates: update(prev.openingPlates) };
        }
        return {
          ...prev,
          chaptersPhotos: {
            ...prev.chaptersPhotos,
            [targetId]: update(prev.chaptersPhotos[targetId] ?? []),
          },
        };
      });
    },
    [],
  );

  const handleRemovePhoto = useCallback((targetId: string, photoId: string) => {
    setLayoutState((prev) => {
      if (targetId === OPENING_TARGET_ID) {
        return {
          ...prev,
          openingPlates: prev.openingPlates.filter((p) => p.id !== photoId),
        };
      }
      return {
        ...prev,
        chaptersPhotos: {
          ...prev.chaptersPhotos,
          [targetId]: (prev.chaptersPhotos[targetId] ?? []).filter((p) => p.id !== photoId),
        },
      };
    });
  }, []);

  const handleAddPhotos = useCallback((targetId: string, newPhotos: PhotoItem[]) => {
    setLayoutState((prev) => {
      if (targetId === OPENING_TARGET_ID) {
        return {
          ...prev,
          openingPlates: [...prev.openingPlates, ...newPhotos],
        };
      }
      return {
        ...prev,
        chaptersPhotos: {
          ...prev.chaptersPhotos,
          [targetId]: [...(prev.chaptersPhotos[targetId] ?? []), ...newPhotos],
        },
      };
    });
  }, []);

  const handleResetAll = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora erro de armazenamento
    }
    setLayoutState({
      logoSrc: OPENING_DATA.logoSrc ?? '',
      openingPlates: OPENING_DATA.featuredPlates,
      chaptersPhotos: getDefaultChaptersPhotos(),
    });
  }, []);

  const firstChapter = chapters[0];
  const lastChapter = chapters[chapters.length - 1];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#fffdf9] text-[#2c2420]">
        <Preloader
          photos={allPhotos}
          logoSrc={openingData.logoSrc}
          logoAlt={openingData.logoAlt}
        />

        <ChapterNavigator
          chapters={chapters}
          onOpenOrganizer={canEdit ? () => setOrganizerOpen(true) : undefined}
        />

        <main
          className="relative overflow-x-clip"
          style={{
            background:
              'linear-gradient(180deg, #FFFDF9 0%, #FDE1EA 12%, #FBE88E 23%, #E8DFF7 34%, #F8DFB4 40%, #F8C6D0 49%, #9C6E42 60%, #477D55 68%, #8AC5EE 77%, #4E2D73 86%, #B92F38 93%, #FFFFFF 97%, #F1E9DD 100%)',
          }}
        >
          <OpeningStage
            data={openingData}
            palette={firstChapter.palette}
            onSelectPhoto={setSelectedPhoto}
          />

          {chapters.map((chapter, index) => {
            const prevChapter = chapters[index - 1];
            const nextChapter = chapters[index + 1];
            const prevColor = prevChapter
              ? prevChapter.palette.backgroundEnd
              : firstChapter.palette.background;
            const nextColor = nextChapter
              ? nextChapter.palette.background
              : '#FFFFFF';

            return (
              <ChapterSection
                key={chapter.id}
                chapter={chapter}
                prevColor={prevColor}
                nextColor={nextColor}
                onSelectPhoto={setSelectedPhoto}
              />
            );
          })}

          <ClosingStage
            data={CLOSING_DATA}
            prevColor={lastChapter.palette.backgroundEnd}
            logoSrc={openingData.logoSrc}
            logoAlt={openingData.logoAlt}
          />
        </main>

        {canEdit && (
          <PhotoOrganizerDrawer
            open={organizerOpen}
            onClose={() => setOrganizerOpen(false)}
            logoSrc={layoutState.logoSrc}
            onChangeLogo={handleChangeLogo}
            openingPlates={layoutState.openingPlates}
            chapters={chapters}
            onMovePhoto={handleMovePhoto}
            onReorderPhoto={handleReorderPhoto}
            onUpdateCaption={handleUpdateCaption}
            onRemovePhoto={handleRemovePhoto}
            onAddPhotos={handleAddPhotos}
            onResetAll={handleResetAll}
            storageNotice={storageNotice}
          />
        )}

        <MediaLightbox
          photo={selectedPhoto}
          photos={allPhotos}
          onClose={() => setSelectedPhoto(null)}
          onNavigate={setSelectedPhoto}
        />
      </div>
    </MotionConfig>
  );
}
