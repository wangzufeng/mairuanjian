// 泰国用户端环境配置
// 'test' | 'th' | 'kz' | 'ru'  上线前根据目标环境切换
const ENV = 'th';

// 海外集合用户端（intl_user）是否强制走测试服 cs9 域名
// true：从 intl_user 端登录后所有请求走 cs9（不影响 th_user/kz_user/new_ru_user/kh_user 独立端）
// false：按 ENV / app_mode 正常路由到正式服
const INTL_USER_USE_TEST = false;

const ENV_CONFIG = {
  test: {
    baseUrl: 'https://cs9.chenlinzuwu.com/index.php/ApiV5/',
    mobileUrl: 'https://cs4.chenlinzuwu.com/H5/#/'
  },
  th: {
    baseUrl: 'https://xcx.tl.mdm.pw/index.php/ApiV5/',
    mobileUrl: 'https://xcx.ss.zu99.cn/H5/#/'
  },
  kz: {
    baseUrl: 'https://xcx.hsk.mdm.pw/index.php/ApiV5/',
    mobileUrl: 'https://xcx.ss.zu99.cn/H5/#/'
  },
  ru: {
    baseUrl: 'https://xcx.eg.mdm.pw/index.php/ApiV5/',
    mobileUrl: 'https://xcx.ss.zu99.cn/H5/#/'
  },
  kh: {
    baseUrl: 'https://xcx.jpz.pj-soft.tech/index.php/ApiV5/',
    mobileUrl: 'https://xcx.jpz.pj-soft.tech/H5/#/'
  }
};

// 根据当前语言/app_mode 动态获取 baseUrl
// 海外集合用户端（intl_user）切换国家时会同步写入 app_mode，按 app_mode 判断更可靠
export function getBaseUrlByLocale(locale) {
  // 测试环境：所有端统一走 cs9
  if (ENV === 'test') return ENV_CONFIG['test'].baseUrl;

  // 海外集合用户端测试模式：从 intl_user 进入的会话强制走 cs9 测试服
  // 通过 storage 标记 intl_user_test_mode 判断（intl_user logo 页登录时写入）
  if (INTL_USER_USE_TEST) {
    try {
      if (uni.getStorageSync('intl_user_test_mode') === 1) {
        return ENV_CONFIG['test'].baseUrl;
      }
    } catch (e) {}
  }

  // 优先按 app_mode 判断（海外集合用户端切国家时会切 app_mode）
  try {
    const appMode = uni.getStorageSync('app_mode');
    // 中国（测试）选项：从 intl_user 选中国时走测试服 cs9，便于用 +86 号码验证流程
    if (appMode === 'cn') return ENV_CONFIG['test'].baseUrl;
    if (appMode === 'kh_user') return ENV_CONFIG['kh'].baseUrl;
    if (appMode === 'kz_user') return ENV_CONFIG['kz'].baseUrl;
    if (appMode === 'new_ru_user') return ENV_CONFIG['ru'].baseUrl;
    if (appMode === 'th_user') return ENV_CONFIG['th'].baseUrl;
  } catch(e) {}

  // app_mode 缺失时按语言区分（兼容老逻辑）
  if (locale === 'kz') return ENV_CONFIG['kz'].baseUrl;
  if (locale === 'ru') return ENV_CONFIG['ru'].baseUrl;
  if (locale === 'km') return ENV_CONFIG['kh'].baseUrl;
  if (locale === 'en') {
    try {
      const appMode = uni.getStorageSync('app_mode');
      if (appMode === 'kh_user') return ENV_CONFIG['kh'].baseUrl;
    } catch(e) {}
  }
  const cfg = ENV_CONFIG[locale] || ENV_CONFIG['th'];
  return cfg.baseUrl;
}

export default {
  ENV,
  INTL_USER_USE_TEST,
  baseUrl: ENV_CONFIG[ENV].baseUrl,
  mobileUrl: ENV_CONFIG[ENV].mobileUrl,
  ENV_CONFIG
};
