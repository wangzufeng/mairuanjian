/**
 * APP 统一模式配置（海外用户集合端）
 *
 * 本应用仅保留「海外用户集合端」(intl_user)，用户在登录页选择国家后，
 * 会切换到对应的国家子模式（th_user / kz_user / kh_user / new_ru_user），
 * 用于决定 API 域名、platform、货币与默认区号。
 *
 * DEFAULT_MODE: 默认端，设为 null 走自动检测
 * MODES: 所有端的配置表，新加国家只需加一条
 */

const DEFAULT_MODE = 'intl_user';

const MODES = {
  // ===== 海外集合用户端（统一入口）=====
  intl_user: {
    name: '海外集合用户端',
    locale: 'th',
    baseUrl: 'https://xcx.tl.mdm.pw/index.php/ApiV5/',
    platform: '1',
    currency: '฿',
    defaultAreaCode: { name: '+66', code: '66' },
    entryPage: '/pages/intl_user/logo/logo',
    i18nModule: 'th_user',
    features: {
      onlinePayment: true,
    },
  },

  // ===== 国家子模式（在集合端登录页选择国家后切换）=====
  th_user: {
    name: '泰国用户端',
    locale: 'th',
    baseUrl: 'https://xcx.tl.mdm.pw/index.php/ApiV5/',
    platform: '1',
    currency: '฿',
    defaultAreaCode: { name: '+66', code: '66' },
    entryPage: '/pages/intl_user/logo/logo',
    i18nModule: 'th_user',
    features: {
      onlinePayment: true,
    },
  },
  kz_user: {
    name: '哈萨克斯坦用户端',
    locale: 'kz',
    baseUrl: 'https://xcx.hsk.mdm.pw/index.php/ApiV5/',
    platform: '11121',
    currency: '₸',
    defaultAreaCode: { name: '+7', code: '7' },
    entryPage: '/pages/intl_user/logo/logo',
    i18nModule: 'th_user',
    features: {
      onlinePayment: false,
    },
  },
  kh_user: {
    name: '柬埔寨用户端',
    locale: 'en',
    baseUrl: 'https://xcx.jpz.pj-soft.tech/index.php/ApiV5/',
    platform: '11123',
    currency: '$',
    defaultAreaCode: { name: '+855', code: '855' },
    entryPage: '/pages/intl_user/logo/logo',
    i18nModule: 'th_user',
    features: {
      onlinePayment: false,
    },
  },
  new_ru_user: {
    name: '俄罗斯用户端',
    locale: 'ru',
    baseUrl: 'https://xcx.eg.mdm.pw/index.php/ApiV5/',
    platform: '11122',
    currency: '₽',
    defaultAreaCode: { name: '+7', code: '7' },
    entryPage: '/pages/intl_user/logo/logo',
    i18nModule: 'ru_user',
    features: {
      onlinePayment: true,
    },
  },
};

/**
 * 获取当前模式配置
 * @param {string} mode - app_mode 值，不传则从 storage 读取
 * @returns {object|null}
 */
function getModeConfig(mode) {
  if (!mode) {
    try { mode = uni.getStorageSync('app_mode'); } catch(e) {}
  }
  if (mode === 'ru_user') mode = 'new_ru_user';
  return MODES[mode] || null;
}

/**
 * 获取当前货币符号
 */
function getCurrency(mode) {
  const config = getModeConfig(mode);
  return config ? config.currency : '฿';
}

/**
 * 获取当前默认区号
 */
function getDefaultAreaCode(mode) {
  const config = getModeConfig(mode);
  return config ? config.defaultAreaCode : { name: '+66', code: '66' };
}

/**
 * 判断当前模式是否支持某功能
 * @param {string} featureName - 功能名，如 'onlinePayment'
 */
function hasFeature(featureName, mode) {
  const config = getModeConfig(mode);
  return config && config.features ? !!config.features[featureName] : true;
}

module.exports = {
  DEFAULT_MODE,
  MODES,
  getModeConfig,
  getCurrency,
  getDefaultAreaCode,
  hasFeature,
};
