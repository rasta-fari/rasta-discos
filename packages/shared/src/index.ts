// ── Imagem ──────────────────────────────────────────────────────────────────
export interface DiscoImagem {
  id: string;
  url: string;
  urlWebp: string;
  urlThumb: string;      // 400x400
  urlMedium: string;     // 800x800
  ordem: number;
  isPadrao: boolean;
  nomeOriginal: string;
}

// ── Disco ────────────────────────────────────────────────────────────────────
export type DiscoCat = '12"' | '10"' | '7"';
export type DiscoOrigem = 'nacional' | 'importado';
export type DiscoStatus = 'publicado' | 'rascunho';

export interface DiscoI18nFields {
  artista: string;
  album: string;
  descricao: string;
  h1: string;
  h2: string;
  slug: string;
}

export interface Disco {
  id: string;
  sku: string;
  gravadora: string;
  ano: number;
  origem: DiscoOrigem;
  categoria: DiscoCat;
  imagens: DiscoImagem[];
  status: DiscoStatus;
  ordem: number;
  criadoEm: number;       // timestamp ms
  atualizadoEm: number;
  // i18n
  pt: DiscoI18nFields;
  en: DiscoI18nFields;
}

// ── Categoria ────────────────────────────────────────────────────────────────
export interface Categoria {
  id: string;
  nome: string;
  slug: string;
  ordem: number;
  ativa: boolean;
}

// ── Config global ─────────────────────────────────────────────────────────
export interface SiteConfig {
  whatsappUrl: string;
  gaTag: string;
  tituloPrincipal: { pt: string; en: string };
  subtituloPrincipal: { pt: string; en: string };
  ctaLabel: { pt: string; en: string };
}

// ── Admin user ───────────────────────────────────────────────────────────────
export interface AdminUser {
  uid: string;
  email: string;
  totpEnabled: boolean;
  totpSecret?: string;    // encrypted, server-side only
}

// ── Firestore collection paths ───────────────────────────────────────────────
export const COLLECTIONS = {
  DISCOS: 'discos',
  CATEGORIAS: 'categorias',
  CONFIG: 'config',
  ADMIN_USERS: 'adminUsers',
} as const;

export const CONFIG_DOC_ID = 'site';
