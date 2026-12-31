import { motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useState } from 'react';
import type { ClosingConfig } from '../../types/retrospective';
import { ShareStoryCard } from '../share/ShareStoryCard';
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
  const [cardOpen, setCardOpen] = useState(false);

  return (
    <footer
      id="encerramento"
      className="relative px-5 pb-28 pt-24 text-center text-[#184B59] pb-safe sm:px-8 sm:pt-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-20 bottom-0 z-0"
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, ${prevColor} 22%, #F0F8FA 58%, #FFFDF4 88%, #FCF198 100%)`,
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto flex max-w-sm flex-col items-center space-y-3"
      >
        <BrandLogo src={logoSrc} alt={logoAlt} size="sm" className="mb-1" />

        <h2 className="font-serif text-[1.45rem] font-normal leading-tight text-[#184B59] sm:text-[1.75rem]">
          {data.title}
        </h2>

        <p className="max-w-[300px] text-[12px] leading-relaxed text-[#2D5E6B]">
          {data.message}
        </p>

        <div className="h-px w-12 bg-[#DCCF4E]/80" aria-hidden="true" />

        {/* Share & Story Card Actions */}
        <div className="flex w-full max-w-[300px] flex-col items-center gap-2 pt-4">
          <p className="text-[11px] leading-relaxed text-[#2D5E6B]">
            Compartilhe para celebrar quem iluminou o nosso primeiro ano e guardar essa lembrança especial.
          </p>

          <button
            type="button"
            onClick={() => setCardOpen(true)}
            className="mt-1 inline-flex min-h-[46px] w-full max-w-[270px] items-center justify-center rounded-2xl bg-[#184B59] px-5 text-[13px] font-medium text-[#FFFDF4] shadow-[0_10px_24px_-12px_rgba(24,75,89,0.55)] transition-colors hover:bg-[#1E5B6C]"
          >
            Gerar meu cartão 2026
          </button>

          <p className="max-w-[275px] text-[10px] leading-snug text-[#3C7382]">
            Escolha o tema, adicione seu nome (opcional) e salve ou envie a imagem direto para o Status do WhatsApp ou Stories do Instagram.
          </p>

          <a
            href="#abertura"
            className="mt-2 inline-flex min-h-[40px] items-center gap-1 rounded-full px-4 text-[11.5px] font-medium text-[#3C7382] transition-colors hover:text-[#184B59]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Início</span>
          </a>
        </div>
      </motion.div>

      <ShareStoryCard
        open={cardOpen}
        onClose={() => setCardOpen(false)}
        logoSrc={logoSrc}
      />
    </footer>
  );
}
