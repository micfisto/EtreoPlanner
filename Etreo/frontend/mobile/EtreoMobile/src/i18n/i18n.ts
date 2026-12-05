export const SUPPORTED_LANGS = ['ru', 'en'] as const;

export type Lang = (typeof SUPPORTED_LANGS)[number];

export const DEFAULT_LANG: Lang = 'ru';

export type LocalizedText = Record<Lang, string>;

export const LANG_LABELS: Record<Lang, string> = {
    ru: 'Русский',
    en: 'English',
};