/**
 * clgjhyhd (泰国用户端) 的 i18n 模块
 * 独立运行，不干扰 fusionApp 的 vue-i18n
 */
import zhMessages from './locales_th_user/zh.json';
import enMessages from './locales_th_user/en.json';
import thMessages from './locales_th_user/th.json';
import kzMessages from './locales_th_user/kz.json';
import ruMessages from './locales_th_user/ru.json';
import kmMessages from './locales_th_user/km.json';

const messages = {
  zh: zhMessages,
  en: enMessages,
  th: thMessages,
  kz: kzMessages,
  ru: ruMessages,
  km: kmMessages
};

let currentLocale = 'th';
let localeChangeCallbacks = [];

// 根据系统区域推断默认语言
function detectLocaleByRegion() {
  // 柬埔寨端（kh_user）默认英文
  try {
    const appMode = uni.getStorageSync('app_mode');
    if (appMode === 'kh_user') return 'en';
  } catch (e) {}

  try {
    const sysInfo = uni.getSystemInfoSync();
    const lang = (sysInfo.language || '').toLowerCase();
    // 哈萨克斯坦：kk / kk-KZ
    if (lang.startsWith('kk')) return 'kz';
    // 俄罗斯：ru / ru-RU
    if (lang.startsWith('ru')) return 'ru';
  } catch (e) {}
  return 'th';
}

try {
  const savedLocale = uni.getStorageSync('th_user_locale');
  if (savedLocale && messages[savedLocale]) {
    currentLocale = savedLocale;
  } else {
    // 没有缓存语言时，根据系统区域自动选择
    currentLocale = detectLocaleByRegion();
  }
} catch (e) {}

export function t(key, params = {}) {
  const resolveValue = (locale, rawKey) => {
    if (!messages[locale] || !rawKey) return undefined;
    const keys = rawKey.split('.');
    let value = messages[locale];
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return undefined;
      }
    }
    return value;
  };

  let value = resolveValue(currentLocale, key);
  if (value === undefined && typeof key === 'string' && key.includes('.')) {
    const [maybeLocale, ...rest] = key.split('.');
    if (messages[maybeLocale] && rest.length > 0) {
      // 兼容误传入的 "zh.payment.xxx" 这类带语言前缀 key。
      value = resolveValue(maybeLocale, rest.join('.'));
    }
  }
  if (value === undefined && currentLocale !== 'zh') {
    // 当前语言缺失时回退中文，避免页面直接展示 key。
    value = resolveValue('zh', key);
  }
  if (value === undefined) return key;

  if (typeof value === 'string' && Object.keys(params).length > 0) {
    return value.replace(/\{(\w+)\}/g, (match, paramName) => {
      return params[paramName] !== undefined ? params[paramName] : match;
    });
  }
  return value;
}

export function setLocale(locale) {
  if (messages[locale]) {
    currentLocale = locale;
    try {
      uni.setStorageSync('th_user_locale', locale);
    } catch (e) {}
    localeChangeCallbacks.forEach((cb) => {
      try { cb(locale); } catch (e) {}
    });
  }
}

export function getLocale() {
  return currentLocale;
}

export function registerLocaleChangeCallback(callback) {
  if (typeof callback === 'function') {
    localeChangeCallbacks.push(callback);
  }
}

export function getSupportedLocales() {
  return Object.keys(messages);
}

export const T = t;
export const setLanguage = setLocale;

export default { t, T, setLocale, setLanguage, getLocale, getSupportedLocales, registerLocaleChangeCallback, messages };
