import type { TargetLanguage } from '../types';

export const SUPPORTED_LANGUAGES: TargetLanguage[] = [
  {
    id: 'en',
    code: 'en-US',
    name: 'Anglais',
    nativeName: 'English (US)',
    flag: '🇺🇸',
    voiceLang: 'en-US'
  },
  {
    id: 'es',
    code: 'es-ES',
    name: 'Espagnol',
    nativeName: 'Español',
    flag: '🇪🇸',
    voiceLang: 'es-ES'
  },
  {
    id: 'de',
    code: 'de-DE',
    name: 'Allemand',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    voiceLang: 'de-DE'
  },
  {
    id: 'it',
    code: 'it-IT',
    name: 'Italien',
    nativeName: 'Italiano',
    flag: '🇮🇹',
    voiceLang: 'it-IT'
  },
  {
    id: 'fr',
    code: 'fr-FR',
    name: 'Français',
    nativeName: 'Français',
    flag: '🇫🇷',
    voiceLang: 'fr-FR'
  },
  {
    id: 'pt',
    code: 'pt-PT',
    name: 'Portugais',
    nativeName: 'Português',
    flag: '🇵🇹',
    voiceLang: 'pt-PT'
  },
  {
    id: 'ja',
    code: 'ja-JP',
    name: 'Japonais',
    nativeName: '日本語',
    flag: '🇯🇵',
    voiceLang: 'ja-JP'
  },
  {
    id: 'zh',
    code: 'zh-CN',
    name: 'Chinois Mandarin',
    nativeName: '中文 (普通话)',
    flag: '🇨🇳',
    voiceLang: 'zh-CN'
  }
];
