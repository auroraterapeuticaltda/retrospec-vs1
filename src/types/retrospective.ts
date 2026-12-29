export type PhotoAspect = '3:4' | '4:5' | '1:1' | '4:3' | '16:9' | '9:16';

export type PhotoFrameStyle = 'editorial' | 'mounted' | 'deckle' | 'clean';

export type PhotoCompositionType =
  | 'spotlight'
  | 'duo'
  | 'mosaic'
  | 'stacked'
  | 'carousel'
  | 'sequence'
  | 'expandable'
  | 'women-panel';

export type TexturePreset = 'cotton' | 'linen' | 'warm-grain' | 'fiber';

export type DecorationPreset =
  | 'handprints-opening'
  | 'carnival-kids'
  | 'womens-day'
  | 'easter'
  | 'mothers-day'
  | 'sao-joao'
  | 'sao-jogo'
  | 'childrens-day'
  | 'halloween-cute'
  | 'christmas-snow';

export type TransitionCurve = 'organic-wave' | 'torn-paper' | 'arch-cut';

export interface ChapterPalette {
  /** Fundo principal do capítulo */
  background: string;
  /** Fundo secundário para transição gradual */
  backgroundEnd: string;
  /** Cores intermediárias opcionais para gradientes multicores fiéis ao tema */
  gradientStops?: string[];
  /** Superfície de cartões e molduras */
  surface: string;
  /** Cor principal de leitura */
  ink: string;
  /** Cor secundária para legendas e períodos */
  muted: string;
  /** Cor de destaque emocional do capítulo */
  accent: string;
  /** Tom secundário para elementos gráficos ambientais */
  accentSoft: string;
  /** Cor do fio narrativo contínuo neste trecho */
  threadColor: string;
  /** Indica tema escuro (ex.: Halloween) para ajuste fino de contraste */
  isDark?: boolean;
}

export interface PhotoItem {
  id: string;
  /** Caminho da imagem real quando disponível (ex: /assets/webp/foto.webp) */
  src?: string;
  /** Link opcional de Reel ou publicação do Instagram para incorporação direta no carrossel */
  instagramUrl?: string;
  /** Texto alternativo acessível */
  alt: string;
  /** Legenda discreta opcional */
  caption?: string;
  /** Rótulo curto de destaque (ex.: cor da mão ou tema do painel) */
  tag?: string;
  /** Rótulo de referência do arquivo visual para substituição futura */
  plateLabel: string;
  aspect: PhotoAspect;
  frameStyle?: PhotoFrameStyle;
  /** Ajuste fino de recorte para preservar rostos em fotos verticais */
  objectPosition?: 'center' | 'top';
  /** Rotação física sutil em graus (-3 a 3) */
  rotation?: number;
  /** Cor neutra provisória da lâmina gráfica */
  placeholderTone: string;
  /** Motivo gráfico geométrico discreto do placeholder */
  placeholderMotif?: 'horizon' | 'arch' | 'oval' | 'layered' | 'frame';
}

export interface PhotoGroupConfig {
  id: string;
  composition: PhotoCompositionType;
  /** Pequena intervenção emocional antes do conjunto fotográfico */
  intervention?: string;
  /** Título discreto para galerias expansíveis */
  expandLabel?: string;
  photos: PhotoItem[];
}

export interface VideoItem {
  id: string;
  title: string;
  caption?: string;
  sourceType: 'local' | 'instagram';
  videoSrc?: string;
  instagramUrl?: string;
  thumbnailSrc?: string;
  aspect: '9:16' | '4:5';
  duration?: string;
  placeholderTone: string;
}

export interface ChapterConfig {
  id: string;
  indexLabel: string;
  period: string;
  title: string;
  shortText: string;
  closingNote?: string;
  palette: ChapterPalette;
  texture: TexturePreset;
  decorations: DecorationPreset;
  transitionToNext: TransitionCurve;
  photoGroups: PhotoGroupConfig[];
  videos?: VideoItem[];
}

export interface OpeningConfig {
  clinicName: string;
  /** Caminho opcional da logo oficial (ex.: /logo-aurora.png) */
  logoSrc?: string;
  logoAlt?: string;
  subtitle: string;
  year: string;
  tagline: string;
  location: string;
  scrollHint: string;
  featuredPlates: PhotoItem[];
}

export interface ClosingConfig {
  title: string;
  message: string;
  gratitudeLine: string;
  signature: string;
  location: string;
  year: string;
}
