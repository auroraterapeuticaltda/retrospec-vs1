import { motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import type { ClosingConfig } from '../../types/retrospective';
import { BrandLogo } from '../ui/BrandLogo';

interface ClosingStageProps {
  data: ClosingConfig;
  prevColor: string;
  logoSrc?: string;
  logoAlt?: string;
}

export function ClosingStage({
  data,
  prevColor,
  logoSrc,
  logoAlt,
}: ClosingStageProps) {
  return (
    <footer
      id="encerramento"
      className="relative px-5 pb-28 pt-24 text-center text-[#2C2420] sm:px-8 sm:pt-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 bottom-0 z-0"
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, ${prevColor} 28%, #FAF7F2 65%, #F1E9DD 100%)`,
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto flex max-w-xs flex-col items-center space-y-2.5"
      >
        <BrandLogo src={logoSrc} alt={logoAlt} size="sm" className="mb-2" />

        <h2 className="font-serif text-[1.35rem] font-normal leading-tight sm:text-[1.6rem]">
          {data.title}
        </h2>

        <p className="text-[11.5px] leading-relaxed text-[#5D5146]">
          {data.message}
        </p>

        <div className="pt-3">
          <p className="font-serif text-[12.5px] text-[#2C2420]">
            {data.gratitudeLine}
          </p>
          <p className="mt-0.5 text-[10px] tracking-wide text-[#74675B]">
            {data.signature}
          </p>
        </div>

        <a
          href="#abertura"
          className="mt-2 inline-flex min-h-[40px] items-center gap-1 px-4 text-[10.5px] font-medium text-[#5D5146] transition-colors hover:text-[#2C2420]"
        >
          <ArrowUp className="h-3 w-3" />
          <span>Início</span>
        </a>
      </motion.div>
    </footer>
  );
}
