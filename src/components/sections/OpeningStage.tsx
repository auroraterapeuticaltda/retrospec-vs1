import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { ChapterPalette, OpeningConfig, PhotoItem } from '../../types/retrospective';
import { PhotoPlate } from '../media/PhotoPlate';
import { BrandLogo } from '../ui/BrandLogo';

interface OpeningStageProps {
  data: OpeningConfig;
  palette: ChapterPalette;
  onSelectPhoto: (photo: PhotoItem) => void;
}

export function OpeningStage({
  data,
  palette,
  onSelectPhoto,
}: OpeningStageProps) {
  const [mainPlate, secondPlate] = data.featuredPlates;

  return (
    <section
      id="abertura"
      className="relative flex min-h-[82svh] flex-col items-center justify-center px-5 pb-20 pt-14 text-center sm:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -bottom-20 z-0"
        style={{
          background:
            'linear-gradient(180deg, #FFFDF9 0%, #FCEFE5 48%, rgba(255, 248, 241, 0) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-xs flex-col items-center space-y-6 sm:max-w-sm">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center space-y-1"
        >
          <BrandLogo src={data.logoSrc} alt={data.logoAlt} size="md" className="mb-3" />

          <p className="text-[9.5px] font-medium tracking-[0.2em] text-[#695C54]">
            {data.clinicName} · {data.location}
          </p>

          <p className="pt-1 text-[9.5px] font-medium tracking-[0.22em] text-[#E05A47]">
            {data.subtitle}
          </p>

          <h1 className="font-serif text-[2.35rem] font-normal leading-none tracking-tight text-[#2C2420] tabular-nums sm:text-[2.9rem]">
            {data.year}
          </h1>

          <p className="pt-0.5 font-serif text-[12.5px] italic text-[#52453C]">
            {data.tagline}
          </p>
        </motion.div>

        <div className="grid w-full max-w-[240px] grid-cols-12 items-end gap-2 sm:max-w-[280px]">
          {mainPlate && (
            <div className="col-span-7">
              <PhotoPlate
                photo={mainPlate}
                palette={palette}
                onSelect={onSelectPhoto}
                priority
              />
            </div>
          )}
          {secondPlate && (
            <div className="col-span-5 pb-2.5">
              <PhotoPlate
                photo={secondPlate}
                palette={palette}
                onSelect={onSelectPhoto}
                priority
              />
            </div>
          )}
        </div>

        <a
          href="#cap-01-inicio"
          className="inline-flex min-h-[40px] flex-col items-center justify-center gap-1 text-[10px] font-medium tracking-wide text-[#695C54] transition-colors hover:text-[#2C2420]"
        >
          <span>{data.scrollHint}</span>
          <ArrowDown className="h-3 w-3 text-[#E05A47]" />
        </a>
      </div>
    </section>
  );
}
