import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { ChapterPalette, OpeningConfig, PhotoItem } from '../../types/retrospective';
import { BrandLogo } from '../ui/BrandLogo';

interface OpeningStageProps {
  data: OpeningConfig;
  palette: ChapterPalette;
  onSelectPhoto: (photo: PhotoItem) => void;
}

export function OpeningStage({ data }: OpeningStageProps) {
  return (
    <section
      id="abertura"
      className="relative flex min-h-[88svh] flex-col items-center justify-center px-4 pb-20 pt-16 text-center sm:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -bottom-24 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(252, 241, 152, 0.36) 0%, rgba(252, 241, 152, 0) 48%), radial-gradient(circle at 18% 72%, rgba(154, 204, 219, 0.28) 0%, rgba(154, 204, 219, 0) 52%), radial-gradient(circle at 84% 70%, rgba(207, 227, 213, 0.3) 0%, rgba(207, 227, 213, 0) 50%), linear-gradient(180deg, #FFFDF4 0%, #F0F8FA 48%, rgba(255, 248, 241, 0) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[356px] flex-col items-center space-y-8 sm:max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <BrandLogo src={data.logoSrc} alt={data.logoAlt} size="lg" className="mb-5" />

          <p className="text-[9.5px] font-medium tracking-[0.22em] text-[#3C7382]">
            {data.clinicName} · {data.location}
          </p>

          <p className="pt-2.5 text-[10px] font-medium tracking-[0.24em] text-[#8F7A14]">
            {data.subtitle}
          </p>

          <h1 className="mt-1 font-serif text-[2.85rem] font-normal leading-none tracking-tight text-[#184B59] tabular-nums sm:text-[3.4rem]">
            {data.year}
          </h1>

          <div
            aria-hidden="true"
            className="my-5 h-[2px] w-12 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #F2E462 0%, #9ACCDB 100%)',
            }}
          />

          <p className="whitespace-pre-line font-serif text-[13px] leading-[1.6] text-[#1E4F5E] sm:text-[14.5px]">
            {data.tagline}
          </p>
        </motion.div>

        <motion.a
          href="#cap-01-inicio"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="inline-flex min-h-[44px] flex-col items-center justify-center gap-1.5 text-[10.5px] font-medium tracking-[0.16em] text-[#3C7382] transition-colors hover:text-[#184B59]"
        >
          <span>{data.scrollHint}</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#3C7382]" />
        </motion.a>
      </div>
    </section>
  );
}
