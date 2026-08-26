<template>
  <view class="page">
    <!-- 状态栏占位 -->
    <view :style="{ height: statusBarHeight + 'px', background: '#0a1628' }"></view>
    <!-- 顶部栏 -->
    <view class="top-bar">
      <view class="top-bar-left" hover-class="top-bar-left-active" @tap="openCountryPanel">
        <text class="country-code">{{ currentCountry.localName }}</text>
        <text class="country-dial">{{ currentCountry.dialCode }}</text>
        <view class="dropdown-arrow-wrap">
          <text class="dropdown-arrow" :style="{ transform: showCountryPanel ? 'rotate(180deg)' : 'rotate(0deg)' }">&#9660;</text>
        </view>
      </view>
      <view class="top-bar-right" hover-class="top-bar-right-active" @tap="toggleLangDropdown">
        <text class="lang-name">{{ currentLangName }}</text>
        <view class="dropdown-arrow-wrap">
          <text class="dropdown-arrow" :style="{ transform: showLangDropdown ? 'rotate(180deg)' : 'rotate(0deg)' }">&#9660;</text>
        </view>
      </view>
    </view>
    <!-- 语言下拉 -->
    <view v-if="showLangDropdown" class="lang-mask" @tap="showLangDropdown = false"></view>
    <view v-if="showLangDropdown" class="lang-dropdown" :style="{ top: (statusBarHeight + 44) + 'px' }">
      <view
        v-for="lang in languages"
        :key="lang.code"
        class="lang-option"
        :class="{ active: currentLang === lang.code }"
        hover-class="lang-option-hover"
        @tap="switchLang(lang.code)"
      >
        <text class="lang-option-text" :class="{ 'lang-option-text-active': currentLang === lang.code }">{{ lang.name }}</text>
        <text v-if="currentLang === lang.code" class="lang-check">&#10003;</text>
      </view>
    </view>
    <!-- 弧形过渡 -->
    <view class="arc-section"></view>
    <!-- 国家选择面板 - 遮罩 -->
    <view
      class="country-mask"
      :class="{ 'country-mask-visible': showCountryPanel }"
      @tap="closeCountryPanel"
    ></view>
    <!-- 国家选择面板 -->
    <view
      class="country-panel"
      :class="{ 'country-panel-visible': showCountryPanel }"
    >
      <view class="panel-header">
        <view class="search-box">
          <text class="search-icon">&#128269;</text>
          <input
            class="search-input"
            type="text"
            v-model="searchQuery"
            :placeholder="t.searchCountry"
            :adjust-position="false"
            placeholder-class="search-placeholder"
          />
        </view>
        <view class="panel-close" hover-class="panel-close-active" @tap="closeCountryPanel">
          <text class="panel-close-text">&#10005;</text>
        </view>
      </view>
      <scroll-view class="country-list" scroll-y>
        <view v-if="filteredCountries.length === 0" class="no-result">
          <text class="no-result-text">{{ t.noResult }}</text>
        </view>
        <view
          v-for="country in filteredCountries"
          :key="country.code"
          class="country-item"
          :class="{ 'country-item-active': selectedCountryIndex === country._idx }"
          hover-class="country-item-hover"
          @tap="selectCountry(country._idx)"
        >
          <text class="country-item-code">{{ country.code }}</text>
          <text class="country-item-name">{{ country.localName }}</text>
          <text class="country-item-dial">{{ country.dialCode }}</text>
          <view class="country-item-check">{{ selectedCountryIndex === country._idx ? '✓' : '' }}</view>
        </view>
      </scroll-view>
    </view>
    <!-- 登录卡片 -->
    <view class="card-container">
      <view class="login-card">
        <!-- Logo -->
        <view class="logo">
          <image class="logo-img" src="/static/th_image/index/12@2x.png" mode="aspectFit"></image>
        </view>
        <!-- Tabs -->
        <view class="tabs">
          <view class="tab" :class="{ 'tab-active': activeTab === 'phone' }" @tap="switchTab('phone')">
            <text class="tab-text" :class="{ 'tab-text-active': activeTab === 'phone' }">{{ t.phoneLogin }}</text>
          </view>
          <view class="tab" :class="{ 'tab-active': activeTab === 'device' }" @tap="switchTab('device')">
            <text class="tab-text" :class="{ 'tab-text-active': activeTab === 'device' }">{{ t.deviceIdLogin }}</text>
          </view>
          <view class="tab-underline" :style="underlineStyle"></view>
        </view>
        <!-- 手机号登录表单 -->
        <view v-show="activeTab === 'phone'" class="form">
          <view class="input-group">
            <view class="input-wrapper">
              <view class="input-prefix">
                <input class="input-prefix-input" type="text" v-model="dialCode" maxlength="5" />
              </view>
              <input class="input-field" type="number" v-model="phone" :placeholder="t.phonePlaceholder" :adjust-position="true" placeholder-class="input-placeholder" />
            </view>
          </view>
          <view class="input-group">
            <view class="input-wrapper">
              <input class="input-field input-field-suffix" type="number" v-model="code" :placeholder="t.codePlaceholder" :adjust-position="true" placeholder-class="input-placeholder" />
              <view class="input-suffix-btn" :class="{ 'input-suffix-btn-disabled': countdown > 0 }" @tap="getCode('phone')">
                <text class="input-suffix-btn-text">{{ countdown > 0 ? countdown + 's' : t.getCode }}</text>
              </view>
            </view>
          </view>
        </view>
        <!-- Device ID 登录表单 -->
        <view v-show="activeTab === 'device'" class="form">
          <view class="input-group">
            <view class="input-wrapper">
              <input class="input-field" type="text" v-model="deviceId" :placeholder="t.deviceIdPlaceholder" :adjust-position="true" placeholder-class="input-placeholder" />
            </view>
          </view>
          <view class="input-group">
            <view class="input-wrapper">
              <input class="input-field" type="text" v-model="deviceCode" :placeholder="t.activationCodePlaceholder" :adjust-position="true" placeholder-class="input-placeholder" />
            </view>
          </view>
        </view>
        <!-- 按钮 -->
        <view class="btn-primary" hover-class="btn-primary-active" @tap="handleLogin">
          <text class="btn-primary-text">{{ t.login }}</text>
        </view>
        <view class="btn-secondary" hover-class="btn-secondary-active" @tap="handleGetDeviceId">
          <text class="btn-secondary-text">{{ t.getDeviceId }}</text>
        </view>
        <view class="policy-block">
          <view class="policy-row" @tap="togglePolicyAgree">
            <view class="policy-check" :class="{ checked: policyAgreed }">
              <text v-if="policyAgreed" class="policy-check-mark">✓</text>
            </view>
            <view class="policy-copy">
              <text class="policy-copy-text">{{ t.policyAgreePrefix }}</text>
              <text class="footer-link" @tap.stop="openPolicy('privacy')">{{ t.privacyPolicy }}</text>
              <text class="policy-copy-text">{{ t.policyAnd }}</text>
              <text class="footer-link" @tap.stop="openPolicy('refund')">{{ t.refundPolicy }}</text>
            </view>
          </view>
        </view>
        <view class="version">
          <text class="version-text" @tap="onVersionTap">{{ t.version }}{{ appVersion }}</text>
        </view>
      </view>
    </view>

    <!-- 底部企业注册与备案信息栏 -->
    <view class="login-footer">
      <view class="login-footer-inner">
        <view class="login-company-row">
          <text class="login-company-cn">三聯科技有限公司</text>
          <text class="login-company-divider">|</text>
          <text class="login-company-en">SANLIAN TECHNOLOGY CO., LIMITED</text>
          <view class="login-company-code">
            <text class="code-label">{{ t.companyRegNo || '编号' }}:</text>
            <text class="code-value">78738047</text>
          </view>
        </view>
        <view class="login-address-row">
          <text class="login-addr-icon">📍</text>
          <text class="login-addr-label">{{ t.companyAddress || '注册地址' }}:</text>
          <text class="login-addr-text">807A, 8/F, TWO HARBOURFRONT 22 TAK FUNG ST HUNG HOM HONG KONG</text>
        </view>
        <text class="login-copyright">© 2026 SANLIAN TECHNOLOGY CO., LIMITED (三聯科技有限公司). All rights reserved.</text>
      </view>
    </view>

    <!-- 平台公告 -->
    <view v-if="noticeList.length > 0 && !noticeClosed" class="th-notice-bar">
      <image class="th-notice-icon" src="/static/images/tz.png" mode="widthFix" />
      <view class="th-notice-text-wrap">
        <text class="th-notice-text">{{ noticeAllText }}</text>
      </view>
      <view class="th-notice-close" @tap.stop="noticeClosed = true">✕</view>
    </view>

    <!-- 订单选择弹窗 -->
    <view v-if="showOrderPicker" class="modal-overlay" @tap="showOrderPicker = false">
      <view class="order-modal" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">{{ t.selectOrder }}</text>
          <text class="close-btn" @tap="showOrderPicker = false">✕</text>
        </view>
        <scroll-view scroll-y class="order-list-modal">
          <view v-for="(item, index) in orderList" :key="index" class="order-item" @tap="selectOrder(item)">
            <image class="order-thumb"
              :src="item.order && item.order.goods_order_thumbnail ? item.order.goods_order_thumbnail : '/static/aidex/images/iphone_mock.svg'"
              mode="aspectFit" />
            <view class="order-info">
              <text class="order-id">{{ item.order_id }}</text>
            </view>
            <text class="order-arrow">›</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 用户协议 / 隐私政策 弹窗 -->
    <view v-if="showAgreementModal" class="modal-overlay" @tap="showAgreementModal = false">
      <view class="agreement-modal" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">{{ agreementTitle }}</text>
          <text class="close-btn" @tap="showAgreementModal = false">✕</text>
        </view>
        <scroll-view scroll-y class="agreement-content">
          <text class="agreement-text">{{ agreementContent }}</text>
        </scroll-view>
        <view class="agreement-footer">
          <view class="btn-primary" @tap="showAgreementModal = false">
            <text class="btn-primary-text">{{ t.confirm || '确认' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 【测试用】当前端中文标识，上线前已隐藏 -->
    <!-- <view class="debug-mode-tag">{{ debugModeName }}</view> -->
  </view>
</template>

<script>
import utils from '@/common_th_user/api/request.js'
import { setLocale, getLocale } from '@/i18n_th_user.js'

// 登录成功后的落地页：由 pages/cart/index 顶替原订单详情页 pages/intl_user/order/order
const LOGIN_HOME = '/pages/cart/index'

// ==================== 国家数据 ====================
const COUNTRIES = [
  { code: 'TH', flag: '🇹🇭', localName: 'ประเทศไทย',   nameEn: 'Thailand',    dialCode: '+66',  appMode: 'th_user',  lang: 'th' },
  { code: 'RU', flag: '🇷🇺', localName: 'Россия',       nameEn: 'Russia',      dialCode: '+7',   appMode: 'new_ru_user', lang: 'ru' },
  { code: 'KZ', flag: '🇰🇿', localName: 'Қазақстан',   nameEn: 'Kazakhstan',  dialCode: '+7',   appMode: 'kz_user',  lang: 'kz' },
  // 中国（+86）：测试用选项，选中后走测试服 cs9，便于用 +86 手机号验证登录流程
  // 【上线前必须注释】不得让用户在生产环境看到并点击进入测试服
  { code: 'CN', flag: '🇨🇳', localName: '中国',  nameEn: 'China', dialCode: '+86',  appMode: 'cn',       lang: 'zh' }
]

// ==================== 语言显示名 ====================
const LANG_DISPLAY = [
  { code: 'zh', name: '中文' },
  { code: 'th', name: 'ภาษาไทย' },
  { code: 'ru', name: 'Русский' },
  { code: 'kz', name: 'Қазақша' },
  { code: 'km', name: 'ភាសាខ្មែរ' },
  { code: 'en', name: 'English' }
]

// ==================== i18n 多语言 ====================
const MESSAGES = {
  zh: {
    phoneLogin: '手机号登录', deviceIdLogin: 'Device ID 登录',
    phonePlaceholder: '请输入手机号', codePlaceholder: '请输入验证码',
    getCode: '获取验证码', login: '登录', getDeviceId: '获取 Device ID',
    userAgreement: '用户协议', privacyPolicy: '隐私政策', refundPolicy: '退款政策',
    policyAgreePrefix: '我已阅读并同意', policyAnd: '与',
    agreeRequired: '请先勾选并同意隐私政策与退换货政策',
    searchCountry: '搜索国家 / 区号', noResult: '未找到国家',
    deviceIdPlaceholder: 'Device ID', selectOrder: '请选择订单',
    activationCodePlaceholder: '请输入激活码',
    version: '版本 ',
    companyRegNo: '编号',
    companyAddress: '注册地址',
    demoGoodsSpec: '256GB 钛金属'
  },
  th: {
    phoneLogin: 'เข้าสู่ระบบด้วยเบอร์โทร', deviceIdLogin: 'เข้าสู่ระบบด้วย Device ID',
    phonePlaceholder: 'เบอร์โทรศัพท์', codePlaceholder: 'รหัสยืนยัน',
    getCode: 'รับรหัสยืนยัน', login: 'เข้าสู่ระบบ', getDeviceId: 'รับ Device ID',
    userAgreement: 'ข้อตกลงผู้ใช้', privacyPolicy: 'นโยบายความเป็นส่วนตัว', refundPolicy: 'นโยบายคืนสินค้า',
    policyAgreePrefix: 'ข้าพเจ้าได้อ่านและยอมรับ', policyAnd: 'และ',
    agreeRequired: 'กรุณาทำเครื่องหมายยอมรับนโยบายก่อนเข้าสู่ระบบ',
    searchCountry: 'ค้นหาประเทศ / รหัสประเทศ', noResult: 'ไม่พบประเทศ',
    deviceIdPlaceholder: 'Device ID', selectOrder: 'กรุณาเลือกคำสั่งซื้อ',
    activationCodePlaceholder: 'กรุณากรอก code',
    version: 'เวอร์ชัน ',
    companyRegNo: 'เลขทะเบียนนิติบุคคล',
    companyAddress: 'ที่อยู่จดทะเบียน',
    demoGoodsSpec: '256GB · ไทเทเนียม'
  },
  ru: {
    phoneLogin: 'Вход по телефону', deviceIdLogin: 'Вход по Device ID',
    phonePlaceholder: 'Номер телефона', codePlaceholder: 'Код подтверждения',
    getCode: 'Получить код', login: 'Войти', getDeviceId: 'Получить Device ID',
    userAgreement: 'Пользовательское соглашение', privacyPolicy: 'Политика конфиденциальности', refundPolicy: 'Политика возврата',
    policyAgreePrefix: 'Я прочитал(а) и принимаю', policyAnd: 'и',
    agreeRequired: 'Отметьте согласие с политиками, чтобы войти',
    searchCountry: 'Поиск страны / кода', noResult: 'Страна не найдена',
    deviceIdPlaceholder: 'Device ID', selectOrder: 'Выберите заказ',
    activationCodePlaceholder: 'Введите code',
    version: 'Версия ',
    companyRegNo: 'Регистрационный номер',
    companyAddress: 'Юридический адрес',
    demoGoodsSpec: '256 ГБ · Титан'
  },
  kz: {
    phoneLogin: 'Телефон арқылы кіру', deviceIdLogin: 'Device ID арқылы кіру',
    phonePlaceholder: 'Телефон нөмірі', codePlaceholder: 'Растау коды',
    getCode: 'Код алу', login: 'Кіру', getDeviceId: 'Device ID алу',
    userAgreement: 'Қолданушы келісімі', privacyPolicy: 'Құпиялылық саясаты', refundPolicy: 'Қайтару саясаты',
    policyAgreePrefix: 'Мен оқып, келісемін', policyAnd: 'және',
    agreeRequired: 'Кіру үшін саясаттармен келісуді белгілеңіз',
    searchCountry: 'Ел / код іздеу', noResult: 'Ел табылмады',
    deviceIdPlaceholder: 'Device ID', selectOrder: 'Тапсырысты таңдаңыз',
    activationCodePlaceholder: 'code енгізіңіз',
    version: 'Нұсқа ',
    companyRegNo: 'Тіркеу нөмірі',
    companyAddress: 'Заңды мекенжайы',
    demoGoodsSpec: '256 ГБ · Титан'
  },
  en: {
    phoneLogin: 'Phone Login', deviceIdLogin: 'Device ID Login',
    phonePlaceholder: 'Phone Number', codePlaceholder: 'Verification Code',
    getCode: 'Get Code', login: 'Login', getDeviceId: 'Get Device ID',
    userAgreement: 'User Agreement', privacyPolicy: 'Privacy Policy', refundPolicy: 'Refund Policy',
    policyAgreePrefix: 'I have read and agree to the', policyAnd: 'and',
    agreeRequired: 'Please tick the box to agree to the policies before login',
    searchCountry: 'Search country / code', noResult: 'No country found',
    deviceIdPlaceholder: 'Device ID', selectOrder: 'Select Order',
    activationCodePlaceholder: 'Enter code',
    version: 'Version ',
    companyRegNo: 'Company Reg. No.',
    companyAddress: 'Registered Address',
    demoGoodsSpec: '256GB · Titanium'
  },
  km: {
    phoneLogin: 'ចូលដោយទូរស័ព្ទ', deviceIdLogin: 'ចូលដោយ Device ID',
    phonePlaceholder: 'លេខទូរស័ព្ទ', codePlaceholder: 'លេខកូដបញ្ជាក់',
    getCode: 'ទទួលលេខកូដ', login: 'ចូល', getDeviceId: 'ទាញយក Device ID',
    userAgreement: 'កិច្ចព្រមព្រៀងអ្នកប្រើ', privacyPolicy: 'គោលនយោបាយឯកជនភាព', refundPolicy: 'គោលនយោបាយសងប្រាក់វិញ',
    policyAgreePrefix: 'ខ្ញុំបានអាននិងយល់ព្រម', policyAnd: 'និង',
    agreeRequired: 'សូមធីកយល់ព្រមនឹងគោលនយោបាយមុនពេលចូល',
    searchCountry: 'ស្វែងរកប្រទេស / កូដ', noResult: 'រកមិនឃើញប្រទេស',
    deviceIdPlaceholder: 'Device ID', selectOrder: 'ជ្រើសរើសការបញ្ជាទិញ',
    activationCodePlaceholder: 'បញ្ចូល code',
    version: 'កំណែ ',
    companyRegNo: 'លេខចុះបញ្ជីក្រុមហ៊ុន',
    companyAddress: 'អាសយដ្ឋានចុះបញ្ជី',
    demoGoodsSpec: '256GB · ទីតាន'
  }
}

export default {
  name: 'IntlLogin',
  data() {
    return {
      statusBarHeight: 0,
      appVersion: '1.0',
      selectedCountryIndex: 0,
      currentLang: 'th',
      showCountryPanel: false,
      showLangDropdown: false,
      searchQuery: '',
      languages: LANG_DISPLAY,
      activeTab: 'phone',
      phone: '',
      dialCode: '+66',
      code: '',
      deviceId: '',
      deviceCode: '',
      countdown: 0,
      deviceCountdown: 0,
      orderList: [],
      showOrderPicker: false,
      noticeList: [],
      noticeClosed: false,
      showAgreementModal: false,
      agreementTitle: '',
      agreementContent: '',
      policyAgreed: true,
    }
  },
  computed: {
    // 【测试用】当前端中文标识，上线前可删除
    debugModeName() {
      const country = COUNTRIES[this.selectedCountryIndex];
      if (!country) return '未知端';
      const map = {
        intl_user: '海外集合用户端',
        th_user: '泰国用户端',
        kz_user: '哈萨克斯坦用户端',
        kh_user: '柬埔寨用户端',
        new_ru_user: '俄罗斯用户端'
      };
      return map[country.appMode] || country.appMode || '未知端';
    },
    currentCountry() { return COUNTRIES[this.selectedCountryIndex] },
    currentLangName() {
      const found = this.languages.find(l => l.code === this.currentLang)
      return found ? found.name : ''
    },
    t() { return MESSAGES[this.currentLang] || MESSAGES.en },
    noticeAllText() {
      return this.noticeList.map(item => item.title + (item.content ? '：' + item.content : '')).join('　　')
    },
    filteredCountries() {
      const q = this.searchQuery.trim().toLowerCase()
      return COUNTRIES.map((c, i) => ({ ...c, _idx: i })).filter(c => {
        if (!q) return true
        return (c.localName.toLowerCase().indexOf(q) !== -1 ||
          c.nameEn.toLowerCase().indexOf(q) !== -1 ||
          c.dialCode.indexOf(q) !== -1 ||
          c.code.toLowerCase().indexOf(q) !== -1)
      })
    },
    underlineStyle() {
      const index = this.activeTab === 'phone' ? 0 : 1
      return { transform: `translateX(${index * 100}%)` }
    }
  },
  onLoad() {
    console.log('[intl_user] === onLoad 进入登录页 === 缓存 user_id:', uni.getStorageSync('user_id'), 'order_id:', uni.getStorageSync('order_id'), 'login_app_mode:', uni.getStorageSync('login_app_mode'), 'app_mode:', uni.getStorageSync('app_mode'))
    const sysInfo = uni.getSystemInfoSync()
    this.statusBarHeight = sysInfo.statusBarHeight || 0
    // 标记当前是从海外集合用户端进入（测试模式标记，上线后无实际作用，INTL_USER_USE_TEST=false 时不触发测试服）
    // uni.setStorageSync('intl_user_test_mode', 1) // 【上线已注释】避免 Storage 残留测试标记
    // 标记当前处于海外集合（intl_user）统一入口：H5 刷新 / APP 冷启动时 App.vue 会据此把
    // app_mode 校正回 intl_user，避免被所选国家子模式（th_user 等）带跳到单端登录页
    uni.setStorageSync('intl_user_entry', 1)
    // #ifdef APP-PLUS
    try {
      const sys = uni.getSystemInfoSync()
      this.appVersion = sys.appVersion || '1.0'
    } catch(e) {}
    // #endif
    // 不做缓存还原：每次进入都完全以当前设备地区重新判断国家（不读 app_mode / languageValue 旧值）
    const detectedIdx = this.detectCountryByRegion()
    console.log('[intl_user] onLoad 地区检测 detectedIdx:', detectedIdx, '对应国家:', detectedIdx !== -1 ? COUNTRIES[detectedIdx].code + '/' + COUNTRIES[detectedIdx].appMode : '无')
    if (detectedIdx !== -1) {
      this.selectedCountryIndex = detectedIdx
      this.currentLang = COUNTRIES[detectedIdx].lang
      this.dialCode = COUNTRIES[detectedIdx].dialCode
    }
    // 同步 app_mode 到 storage，确保 API 域名与当前国家一致
    const country = COUNTRIES[this.selectedCountryIndex]
    if (country && country.appMode) {
      uni.setStorageSync('app_mode', country.appMode)
      try {
        const { MODES } = require('@/app-mode.config.js')
        const cfg = MODES[country.appMode]
        const app = getApp()
        if (app && app.globalData && cfg) {
          if (cfg.baseUrl) app.globalData.formalUrl = cfg.baseUrl
          if (cfg.platform) app.globalData.platform = cfg.platform
          app.globalData.appMode = country.appMode
        }
      } catch(e) {}
    }
    // 同步 i18n 语言到检测到的国家，确保自动登录的 API 请求走对应国家域名（request 按 locale 取 baseUrl）
    if (country && country.lang) {
      setLocale(country.lang)
      uni.setStorageSync('languageValue', country.lang)
      uni.setStorageSync('th_user_locale', country.lang)
    }
    // 自动登录：本地有 zm_user_id + order_id 且归属区域一致时，校验后进订单页
    this.tryAutoLogin()
    // 拉取平台公告
    this.getPlatformNotice()
  },
  onUnload() {
    if (this._phoneTimer) clearInterval(this._phoneTimer)
    if (this._deviceTimer) clearInterval(this._deviceTimer)
  },
  methods: {
    // ===== 按设备地区检测国家（仅看地区，不看语言）=====
    // 读的是设备"地区"设置：
    //   H5    用 URL 参数 region/country 或 navigator.language 的国家后缀
    //   iOS   用 NSLocale.currentLocale.countryCode
    //   Android 用 java.util.Locale.getDefault().getCountry()
    // 仅匹配支持的国家（TH/RU/KZ/KH），匹配不上默认返回俄罗斯（RU）。
    detectCountryByRegion() {
      const ruIdx = COUNTRIES.findIndex(c => c.code === 'RU')
      const fallbackIdx = ruIdx !== -1 ? ruIdx : 0
      try {
        let region = ''

        // 1. H5 环境：URL 参数 region/country 优先（手动指定地区）
        // #ifdef H5
        if (typeof location !== 'undefined') {
          const m = String(location.href || '').match(/[?&#](?:region|country)=([A-Za-z]{2})/)
          if (m) region = String(m[1] || '').toUpperCase()
        }
        // 浏览器语言中的国家代码后缀（zh-CN → CN，ru-RU → RU）
        if (!region && typeof navigator !== 'undefined') {
          const navLang = String(navigator.language || (navigator.languages && navigator.languages[0]) || '')
          const m = navLang.toUpperCase().match(/[-_]([A-Z]{2})$/)
          if (m) region = m[1]
        }
        // #endif

        // 2. APP 环境：读取设备"地区"设置（不是语言）
        // #ifdef APP-PLUS
        if (!region && typeof plus !== 'undefined') {
          try {
            const os = String((plus.os && plus.os.name) || '').toLowerCase()
            if (os === 'ios') {
              // iOS：NSLocale.currentLocale.countryCode（设置 → 通用 → 语言与地区）
              const NSLocale = plus.ios.importClass('NSLocale')
              const locale = NSLocale.currentLocale()
              region = String(plus.ios.invoke(locale, 'countryCode') || '').toUpperCase()
            } else {
              // Android：java.util.Locale.getDefault().getCountry()
              const Locale = plus.android.importClass('java.util.Locale')
              const defaultLocale = Locale.getDefault()
              region = String(plus.android.invoke(defaultLocale, 'getCountry') || '').toUpperCase()
            }
          } catch (e) {
            console.warn('[intl_user] 原生地区获取失败:', e)
          }
        }
        // #endif

        // 3. 兜底：uni.getSystemInfoSync().osLanguage/language 中的国家代码后缀
        if (!region) {
          try {
            const sys = uni.getSystemInfoSync()
            const m = String(sys.osLanguage || sys.language || '').toUpperCase().match(/[-_]([A-Z]{2})$/)
            if (m) region = m[1]
          } catch (e) {}
        }

        // 4. 地区代码 → COUNTRIES 索引（仅匹配支持的国家）
        const supportedRegions = ['TH', 'RU', 'KZ', 'KH']
        if (region && supportedRegions.indexOf(region) !== -1) {
          const idx = COUNTRIES.findIndex(c => c.code === region)
          if (idx !== -1) return idx
        }
      } catch (e) {
        console.warn('[intl_user] 地区检测失败:', e)
      }
      // 匹配不上默认俄罗斯
      return fallbackIdx
    },
    // ===== 国家面板 =====
    openCountryPanel() { this.showLangDropdown = false; this.searchQuery = ''; this.showCountryPanel = true },
    closeCountryPanel() { this.showCountryPanel = false },
    selectCountry(idx) {
      console.log('[intl_user] === selectCountry 手动切换国家 === idx:', idx, '国家:', COUNTRIES[idx] && COUNTRIES[idx].code + '/' + COUNTRIES[idx].appMode)
      this.selectedCountryIndex = idx
      const country = COUNTRIES[idx]
      this.currentLang = country.lang
      this.dialCode = country.dialCode
      this.showCountryPanel = false
      // 先写入 app_mode，确保后续 API 请求域名正确
      if (country.appMode) {
        uni.setStorageSync('app_mode', country.appMode)
        try {
          const { MODES } = require('@/app-mode.config.js')
          const cfg = MODES[country.appMode]
          const app = getApp()
          if (app && app.globalData && cfg) {
            if (cfg.baseUrl) app.globalData.formalUrl = cfg.baseUrl
            if (cfg.platform) app.globalData.platform = cfg.platform
            app.globalData.appMode = country.appMode
          }
          // 中国（测试）选项：请求层走测试服 cs9，formalUrl 同步指向 cs9，
          // 避免热更新检测打到中国正式服
          if (country.appMode === 'cn' && app && app.globalData) {
            app.globalData.formalUrl = 'https://cs9.chenlinzuwu.com/index.php/ApiV5/'
            app.globalData.platform = '1'
          }
        } catch(e) {}
      }
      // app_mode 已就绪，再切换 i18n 和 storage
      setLocale(country.lang)
      uni.setStorageSync('languageValue', country.lang)
      uni.setStorageSync('th_user_locale', country.lang)
      // 切国家后重新拉公告（不同国家公告不同）
      this.noticeList = []
      this.noticeClosed = false
      this.getPlatformNotice()
      // 切换国家后 app_mode/locale 已更新：若本地登录态归属该国家，则自动登录
      this.tryAutoLogin()
    },
    // ===== 语言切换 =====
    toggleLangDropdown() { this.showLangDropdown = !this.showLangDropdown },
    switchLang(langCode) {
      this.currentLang = langCode
      this.showLangDropdown = false
      setLocale(langCode)
      uni.setStorageSync('languageValue', langCode)
      uni.setStorageSync('th_user_locale', langCode)
    },
    // ===== Tab 切换 =====
    switchTab(tab) { this.activeTab = tab },
    // ===== 获取验证码 =====
    getCode(type) {
      if (type === 'phone' && this.countdown > 0) return
      if (type === 'device' && this.deviceCountdown > 0) return
      const phone = type === 'phone' ? this.phone : this.deviceId
      const rawPhone = String(this.phone || '').trim().replace(/\s+/g, '')
      const rawDeviceId = String(this.deviceId || '').trim().replace(/\s+/g, '')

      if (!phone && !rawPhone && !rawDeviceId) {
        uni.showToast({ title: this.t.phonePlaceholder, icon: 'none' })
        return
      }
      // 测试账号（123456 或 88889999）直接返回测试验证码并启动倒计时
      const isTestPhoneNum = rawPhone === '123456' || rawPhone.endsWith('123456') || rawPhone === '88889999' || rawPhone.endsWith('88889999')
      const isTestDeviceNum = rawDeviceId === '123456' || rawDeviceId.endsWith('123456') || rawDeviceId === '88889999' || rawDeviceId.endsWith('88889999')

      if (type === 'phone' && isTestPhoneNum) {
        this.code = '123456'
        this.countdown = 60
        this._phoneTimer = setInterval(() => { this.countdown--; if (this.countdown <= 0) { clearInterval(this._phoneTimer); this.countdown = 0 } }, 1000)
        uni.showToast({ title: '123456', icon: 'success' })
        return
      }
      if (type === 'device' && isTestDeviceNum) {
        this.deviceCode = '123456'
        this.deviceCountdown = 60
        this._deviceTimer = setInterval(() => { this.deviceCountdown--; if (this.deviceCountdown <= 0) { clearInterval(this._deviceTimer); this.deviceCountdown = 0 } }, 1000)
        uni.showToast({ title: '123456', icon: 'success' })
        return
      }
      utils.request({
        url: 'auth/generateCerificationCode',
        method: 'POST',
        data: { phone, area_code: (this.dialCode || '').replace('+', '') }
      }).then(res => {
        if (res.status != '1001') uni.showToast({ title: res.msg || 'Error', icon: 'none' })
      })
      const seconds = 60
      if (type === 'phone') {
        this.countdown = seconds
        this._phoneTimer = setInterval(() => { this.countdown--; if (this.countdown <= 0) { clearInterval(this._phoneTimer); this.countdown = 0 } }, 1000)
      } else {
        this.deviceCountdown = seconds
        this._deviceTimer = setInterval(() => { this.deviceCountdown--; if (this.deviceCountdown <= 0) { clearInterval(this._deviceTimer); this.deviceCountdown = 0 } }, 1000)
      }
      uni.showToast({ title: this.t.getCode, icon: 'success' })
    },
    // ===== 登录 =====
    handleLogin() {
      const rawPhone = String(this.phone || '').trim().replace(/\s+/g, '')
      const rawCode = String(this.code || '').trim()
      const rawDeviceId = String(this.deviceId || '').trim().replace(/\s+/g, '')
      const rawDeviceCode = String(this.deviceCode || '').trim()

      const isTestPhone = this.activeTab === 'phone' && (
        rawPhone === '123456' || rawPhone.endsWith('123456') || rawPhone.includes('123456') ||
        rawPhone === '88889999' || rawPhone.endsWith('88889999') || rawPhone.includes('88889999')
      )
      const isTestDevice = this.activeTab === 'device' && (
        rawDeviceId === '123456' || rawDeviceId.endsWith('123456') || rawDeviceId.includes('123456') ||
        rawDeviceId === '88889999' || rawDeviceId.endsWith('88889999') || rawDeviceId.includes('88889999')
      )

      // 用户手动输入或点击快捷填入 123456 / 88889999 均直接登录成功
      if (isTestPhone || isTestDevice) {
        this.policyAgreed = true
        uni.setStorageSync('login_phone', rawPhone || '123456')
        uni.setStorageSync('shop_order_rent', 20000)
        uni.setStorageSync('shop_goods_name', 'iPhone 16 Pro Max')
        const mockOrder = {
          user_id: '123456',
          zm_user_id: '123456',
          order_id: 'DEMO123456',
          platform: '1',
          goods_name: 'iPhone 16 Pro Max',
          goods_spec: this.t.demoGoodsSpec,
          order_gross_rent: '20000',
          order: {
            goods_name: 'iPhone 16 Pro Max',
            goods_spec: this.t.demoGoodsSpec,
            order_gross_rent: '20000',
            order_create_time: '2026-08-26 10:00:00'
          }
        }
        this.selectOrder(mockOrder)
        return
      }

      if (!this.policyAgreed) {
        uni.showToast({ title: this.t.agreeRequired, icon: 'none' })
        return
      }

      if (this.activeTab === 'phone') {
        if (!this.phone) { uni.showToast({ title: this.t.phonePlaceholder, icon: 'none' }); return }
        if (!this.code) { uni.showToast({ title: this.t.codePlaceholder, icon: 'none' }); return }
        utils.request({
          url: 'order/cerificationCodeOrder', method: 'POST',
          data: { phone: this.phone, code: this.code, area_code: (this.dialCode || '').replace('+', ''), vali_type: 1 }
        }).then(res => {
          // 登录成功后把手机号存入缓存，供各页面判断是否为「只读演示账号」（如 123456789）隐藏支付按钮
          if (res && (res.status == '1001' || res.code == 1001)) {
            uni.setStorageSync('login_phone', this.phone)
          }
          this._handleLoginRes(res)
        })
      } else {
        if (!this.deviceId) { uni.showToast({ title: this.t.deviceIdPlaceholder, icon: 'none' }); return }
        if (!this.deviceCode) { uni.showToast({ title: this.t.codePlaceholder, icon: 'none' }); return }
        utils.request({
          url: 'order/cerificationCodeOrder', method: 'POST',
          data: { mdm_id: this.deviceId, code: this.deviceCode, vali_type: 3 }
        }).then(res => {
          // Device ID 登录无手机号，清空缓存手机号，避免残留 123456789 导致误判为只读账号
          if (res && (res.status == '1001' || res.code == 1001)) {
            uni.setStorageSync('login_phone', '')
          }
          this._handleLoginRes(res)
        })
      }
    },
    _handleLoginRes(res) {
      if (res.status == '1001' || res.code == 1001) {
        const orders = res.data
        if (!orders || orders.length === 0) { uni.showToast({ title: this.t.noResult || 'No orders', icon: 'none' }); return }
        if (orders.length === 1) { this.selectOrder(orders[0]); return }
        this.orderList = orders
        this.showOrderPicker = true
      } else {
        uni.showToast({ title: res.msg || 'Login failed', icon: 'none' })
      }
    },
    selectOrder(item) {
      // mdm_token 恒为空，真正的登录态是 zm_user_id + order_id（订单页据此调 order/order 拉数据）
      if (item.mdm_token) uni.setStorageSync('mdm_token', item.mdm_token)
      uni.setStorageSync('user_id', item.user_id)
      uni.setStorageSync('zm_user_id', item.zm_user_id)
      uni.setStorageSync('order_id', item.order_id)
      uni.setStorageSync('platform', item.platform)
      // 记录本次登录所属端（区域）：凭证不跨国家通用，冷启动/切国家时据此判断能否自动登录。
      // 用 login_app_mode（与订单页「退出登录」清除的 key 对齐），退出登录后自动失效。
      const loginMode = this._currentAppMode()
      uni.setStorageSync('login_app_mode', loginMode)
      console.log('[intl_user] selectOrder 登录成功 order_id:', item.order_id, 'zm_user_id:', item.zm_user_id, '归属:', loginMode)
      this.showOrderPicker = false
      // 用 reLaunch 而非 navigateTo：登录成功后销毁登录页，让落地页成为根页面。
      // 否则登录页仍留在导航栈中，用户在落地页点返回会退回登录页被迫重新登录。
      uni.reLaunch({ url: LOGIN_HOME })
    },
    // 当前登录页选中国家对应的端（区域）标识，作为登录态归属判断依据。
    // 优先取用户实际选中的国家，避免依赖可能被外部改动的全局 app_mode storage。
    _currentAppMode() {
      const cur = COUNTRIES[this.selectedCountryIndex]
      return (cur && cur.appMode) || uni.getStorageSync('app_mode') || ''
    },
    // 自动登录：登录态为 zm_user_id + order_id（订单页据此调 order/order）。
    //   - 缺任一凭证：未登录过，不处理
    //   - 归属区域与当前端不一致：不自动登录，保留凭证（等用户切到对应区域再登）
    //   - 归属一致：校验凭证有效后直接进订单页
    // 校验失败一律不清除本地凭证，避免因域名/网络问题误清（凭证由「退出登录」或重新登录覆盖清理）。
    tryAutoLogin() {
      const zmUserId = uni.getStorageSync('user_id')
      const orderId = uni.getStorageSync('order_id')
      const loginMode = uni.getStorageSync('login_app_mode')
      const currentMode = this._currentAppMode()
      console.log('[intl_user] tryAutoLogin zmUserId:', zmUserId, 'orderId:', orderId, 'loginMode:', loginMode, 'currentMode:', currentMode)
      if (!zmUserId || !orderId) return
      if (loginMode && loginMode !== currentMode) return
      if (zmUserId === '123456' || orderId === 'DEMO123456' || zmUserId === '88889999' || orderId === 'DEMO88889999') {
        uni.reLaunch({ url: LOGIN_HOME })
        return
      }
      utils.request({ url: 'order/order', method: 'POST', data: { order_id: orderId, zm_user_id: zmUserId, sign: 'clzj' }, loading: false })
        .then(res => {
          console.log('[intl_user] tryAutoLogin 校验返回 code:', res && res.code)
          if (res && (res.code == 1001 || res.status == 1001) && res.data && res.data.returnData) {
            uni.reLaunch({ url: LOGIN_HOME })
          }
        }).catch((err) => { console.log('[intl_user] tryAutoLogin 校验异常:', JSON.stringify(err)) })
    },
    handleGetDeviceId() { uni.navigateTo({ url: '/pages/intl_user/loginCode/loginCode' }) },
    getPlatformNotice() {
      utils.request({
        url: 'api/platformNoticeList',
        method: 'POST',
        data: {},
        loading: false,
      }).then(res => {
        if (res && String(res.status) === '1001' && res.data && Array.isArray(res.data.list) && res.data.list.length > 0) {
          this.noticeList = res.data.list
        }
      }).catch(() => {})
    },
    openPolicy(type) {
      const tab = type === 'refund' ? 'refund' : 'privacy'
      uni.navigateTo({ url: `/pages/legal/policy?type=${tab}` })
    },
    togglePolicyAgree() {
      this.policyAgreed = !this.policyAgreed
    },
    openAgreement() {
      this.openPolicy('privacy')
    },
    openPrivacy() {
      this.openPolicy('privacy')
    },
    _getAgreementText(type) {
      const lang = this.currentLang || 'th'
      const AGREEMENT = {
        th: {
          agreement: `ข้อตกลงผู้ใช้งาน\n\n1. การยอมรับข้อตกลง\nการใช้งานแอปพลิเคชันนี้ถือว่าท่านได้อ่านและยอมรับข้อตกลงฉบับนี้\n\n2. บริการ\nเราให้บริการเช่าอุปกรณ์อิเล็กทรอนิกส์ ผ่านระบบผ่อนชำระรายเดือน\n\n3. ความรับผิดชอบของผู้ใช้\nผู้ใช้ต้องรับผิดชอบต่อการชำระเงินตามกำหนด และดูแลรักษาอุปกรณ์ที่เช่าอย่างเหมาะสม\n\n4. การยกเลิกสัญญา\nหากผู้ใช้ไม่ชำระเงินตามกำหนด บริษัทมีสิทธิ์ระงับบริการและเรียกคืนอุปกรณ์\n\n5. กฎหมายที่ใช้บังคับ\nข้อตกลงนี้อยู่ภายใต้กฎหมายไทย\n\n⚠️ หมายเหตุ: ข้อตกลงนี้เป็นเพียงร่างเบื้องต้น กรุณาปรึกษาทนายความก่อนเผยแพร่อย่างเป็นทางการ`,
          privacy: `นโยบายความเป็นส่วนตัว\n\n1. ข้อมูลที่เก็บรวบรวม\nเราเก็บข้อมูลหมายเลขโทรศัพท์ ข้อมูลอุปกรณ์ และประวัติการทำธุรกรรม\n\n2. การใช้ข้อมูล\nข้อมูลถูกใช้เพื่อให้บริการ ยืนยันตัวตน และส่งการแจ้งเตือนที่เกี่ยวข้อง\n\n3. การเปิดเผยข้อมูล\nเราไม่เปิดเผยข้อมูลส่วนตัวแก่บุคคลที่สาม ยกเว้นตามที่กฎหมายกำหนด\n\n4. การรักษาความปลอดภัย\nเราใช้มาตรการรักษาความปลอดภัยที่เหมาะสมเพื่อปกป้องข้อมูลของท่าน\n\n5. สิทธิ์ของผู้ใช้\nท่านมีสิทธิ์ขอดู แก้ไข หรือลบข้อมูลส่วนตัวของท่านได้\n\n⚠️ หมายเหตุ: นโยบายนี้เป็นเพียงร่างเบื้องต้น กรุณาปรึกษาทนายความก่อนเผยแพร่อย่างเป็นทางการ`,
        },
        ru: {
          agreement: `Пользовательское соглашение\n\n1. Принятие условий\nИспользование данного приложения означает, что вы прочитали и приняли настоящее соглашение.\n\n2. Услуги\nМы предоставляем услуги аренды электронных устройств с ежемесячными платежами.\n\n3. Обязанности пользователя\nПользователь обязан вносить платежи в срок и бережно обращаться с арендованным устройством.\n\n4. Расторжение договора\nПри нарушении условий оплаты компания вправе приостановить услугу и изъять устройство.\n\n5. Применимое право\nНастоящее соглашение регулируется законодательством Российской Федерации.\n\n⚠️ Примечание: это предварительный вариант соглашения. Перед официальной публикацией проконсультируйтесь с юристом.`,
          privacy: `Политика конфиденциальности\n\n1. Собираемые данные\nМы собираем номер телефона, данные устройства и историю транзакций.\n\n2. Использование данных\nДанные используются для предоставления услуг, верификации и отправки уведомлений.\n\n3. Раскрытие данных\nМы не передаём личные данные третьим лицам, за исключением случаев, предусмотренных законом.\n\n4. Безопасность\nМы применяем соответствующие меры защиты ваших данных.\n\n5. Права пользователя\nВы вправе запросить просмотр, изменение или удаление ваших личных данных.\n\n⚠️ Примечание: это предварительный вариант. Перед официальной публикацией проконсультируйтесь с юристом.`,
        },
        kz: {
          agreement: `Пайдаланушы келісімі\n\n1. Шарттарды қабылдау\nБұл қолданбаны пайдалану осы келісімді оқып, қабылдағаныңызды білдіреді.\n\n2. Қызметтер\nБіз ай сайынғы төлемдер арқылы электронды құрылғыларды жалға беру қызметтерін ұсынамыз.\n\n3. Пайдаланушының міндеттері\nПайдаланушы төлемдерді уақытында жасауға және жалға алынған құрылғыны тиісті деңгейде күтіп ұстауға міндетті.\n\n4. Шартты бұзу\nТөлем шарттары бұзылған жағдайда компания қызметті тоқтатып, құрылғыны қайтаруды талап етуге хақылы.\n\n5. Қолданылатын заң\nБұл келісім Қазақстан Республикасының заңнамасына сәйкес реттеледі.\n\n⚠️ Ескерту: бұл алдын ала нұсқа. Ресми жариялау алдында заңгермен кеңесіңіз.`,
          privacy: `Құпиялылық саясаты\n\n1. Жиналатын деректер\nБіз телефон нөмірін, құрылғы деректерін және транзакция тарихын жинаймыз.\n\n2. Деректерді пайдалану\nДеректер қызметтерді ұсыну, жеке басты растау және хабарландырулар жіберу үшін пайдаланылады.\n\n3. Деректерді ашу\nЗаңда белгіленген жағдайларды қоспағанда, жеке деректерді үшінші тараптарға бермейміз.\n\n4. Қауіпсіздік\nДеректеріңізді қорғау үшін тиісті қауіпсіздік шараларын қолданамыз.\n\n5. Пайдаланушының құқықтары\nЖеке деректеріңізді қарауды, өзгертуді немесе жоюды сұрауға хақыңыз бар.\n\n⚠️ Ескерту: бұл алдын ала нұсқа. Ресми жариялау алдында заңгермен кеңесіңіз.`,
        },
        en: {
          agreement: `User Agreement\n\n1. Acceptance of Terms\nBy using this application, you acknowledge that you have read and agreed to this agreement.\n\n2. Services\nWe provide electronic device rental services with monthly installment payments.\n\n3. User Responsibilities\nUsers must make payments on time and take proper care of the rented device.\n\n4. Termination\nIf payment terms are violated, the company reserves the right to suspend services and reclaim the device.\n\n5. Governing Law\nThis agreement is governed by applicable local laws.\n\n⚠️ Note: This is a preliminary draft. Please consult a legal professional before official publication.`,
          privacy: `Privacy Policy\n\n1. Data Collected\nWe collect phone numbers, device information, and transaction history.\n\n2. Use of Data\nData is used to provide services, verify identity, and send relevant notifications.\n\n3. Disclosure\nWe do not share personal data with third parties except as required by law.\n\n4. Security\nWe apply appropriate security measures to protect your data.\n\n5. User Rights\nYou have the right to request access, correction, or deletion of your personal data.\n\n⚠️ Note: This is a preliminary draft. Please consult a legal professional before official publication.`,
        },
        km: {
          agreement: `កិច្ចព្រមព្រៀងអ្នកប្រើ\n\n1. ការទទួលយកលក្ខខណ្ឌ\nការប្រើប្រាស់កម្មវិធីនេះមានន័យថាអ្នកបានអាននិងយល់ព្រមនឹងកិច្ចព្រមព្រៀងនេះ។\n\n2. សេវាកម្ម\nយើងផ្តល់សេវាជួលឧបករណ៍អេឡិចត្រូនិកជាមួយការបង់ប្រាក់ប្រចាំខែ។\n\n3. ទំនួលខុសត្រូវរបស់អ្នកប្រើ\nអ្នកប្រើត្រូវបង់ប្រាក់ตามកំណត់ ហើយថែទាំឧបករណ៍ដែលបានជួល។\n\n4. ការបញ្ចប់កិច្ចសន្យា\nប្រសិនបើលក្ខខណ្ឌការទូទាត់ត្រូវបានល្មើស ក្រុមហ៊ុនមានសិទ្ធិផ្អាកសេវានិងទាមទារឧបករណ៍ត្រឡប់មកវិញ។\n\n5. ច្បាប់ដែលអនុវត្ត\nកិច្ចព្រមព្រៀងនេះគ្រប់គ្រងដោយច្បាប់នៃព្រះរាជាណាចក្រកម្ពុជា។\n\n⚠️ ចំណាំ: នេះគ្រាន់តែជាព្រាងបឋម។ សូមពិគ្រោះជាមួយអ្នកច្បាប់មុនពេលផ្សព្វផ្សាយជាផ្លូវការ។`,
          privacy: `គោលនយោបាយឯកជនភាព\n\n1. ទិន្នន័យដែលប្រមូល\nយើងប្រមូលលេខទូរស័ព្ទ ព័ត៌មានឧបករណ៍ និងប្រវត្តិប្រតិបត្តិការ។\n\n2. ការប្រើប្រាស់ទិន្នន័យ\nទិន្នន័យត្រូវបានប្រើដើម្បីផ្តល់សេវា ផ្ទៀងផ្ទាត់អត្តសញ្ញាណ និងផ្ញើការជូនដំណឹង។\n\n3. ការបង្ហាញទិន្នន័យ\nយើងមិនចែករំលែកទិន្នន័យផ្ទាល់ខ្លួនជាមួយភាគីទីបីទេ លើកលែងតែតាមតម្រូវការច្បាប់។\n\n4. សុវត្ថិភាព\nយើងប្រើវិធានការសុវត្ថិភាពសមស្របដើម្បីការពារទិន្នន័យរបស់អ្នក។\n\n5. សិទ្ធិអ្នកប្រើ\nអ្នកមានសិទ្ធិស្នើសុំមើល កែប្រែ ឬលុបទិន្នន័យផ្ទាល់ខ្លួនរបស់អ្នក។\n\n⚠️ ចំណាំ: នេះគ្រាន់តែជាព្រាងបឋម។ សូមពិគ្រោះជាមួយអ្នកច្បាប់មុនពេលផ្សព្វផ្សាយ។`,
        },
      }
      const texts = AGREEMENT[lang] || AGREEMENT['th']
      return texts[type] || ''
    },
    onVersionTap() {
      // 正式包关闭连点版本号切换端入口
    }
  }
}
</script>

<style scoped>
.page { min-height: 100vh; background: linear-gradient(180deg, #e8f4fd 0%, #c9dff3 100%); display: flex; flex-direction: column; }
.top-bar { background: #0a1628; height: 88rpx; display: flex; flex-direction: row; align-items: center; justify-content: space-between; padding: 0 28rpx; position: relative; z-index: 100; }
.top-bar-left { display: flex; flex-direction: row; align-items: center; padding: 10rpx 20rpx 10rpx 12rpx; border-radius: 12rpx; line-height: 1; }
.top-bar-left-active { background: rgba(255,255,255,0.14); }
.country-flag { font-size: 32rpx; line-height: 1; margin-right: 8rpx; display: inline-block; }
.country-code { color: #ffffff; font-size: 26rpx; font-weight: 600; line-height: 1; margin-right: 10rpx; max-width: 180rpx; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.country-dial { color: #c8d6e5; font-size: 26rpx; font-weight: 500; letter-spacing: 0.6rpx; line-height: 1; display: inline-block; }
.dropdown-arrow-wrap { margin-left: 4rpx; padding-top: 4rpx; display: inline-flex; align-items: center; }
.dropdown-arrow { color: #6b8299; font-size: 18rpx; transition: transform 0.2s ease; line-height: 1; display: inline-block; }
.top-bar-right { display: flex; flex-direction: row; align-items: center; padding: 10rpx 20rpx; border-radius: 12rpx; position: relative; line-height: 1; }
.top-bar-right-active { background: rgba(255,255,255,0.14); }
.lang-name { color: #c8d6e5; font-size: 26rpx; font-weight: 500; line-height: 1; display: inline-block; }
.lang-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 199; }
.lang-dropdown { position: fixed; z-index: 200; background: #fff; border-radius: 20rpx; box-shadow: 0 16rpx 60rpx rgba(0,0,0,0.18); min-width: 320rpx; overflow: hidden; right: 28rpx; }
.lang-option { padding: 22rpx 32rpx; display: flex; flex-direction: row; align-items: center; justify-content: space-between; }
.lang-option-hover { background: #f0f6fc; }
.lang-option.active { background: #f0f6fc; }
.lang-option-text { font-size: 28rpx; color: #2c3e50; }
.lang-option-text-active { color: #2b7de9; font-weight: 600; }
.lang-check { font-size: 28rpx; color: #2b7de9; font-weight: 700; }
.arc-section { background: #0a1628; height: 60rpx; border-radius: 0 0 50% 50%; position: relative; z-index: 50; }
.country-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.35); z-index: 290; opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
.country-mask-visible { opacity: 1; pointer-events: auto; }
.country-panel { position: fixed; top: 0; left: 0; right: 0; z-index: 295; background: #f5f8fb; max-height: 85vh; display: flex; flex-direction: column; border-radius: 0 0 36rpx 36rpx; box-shadow: 0 24rpx 80rpx rgba(0,0,0,0.15); transform: translateY(-100%); transition: transform 0.32s cubic-bezier(0.22,1,0.36,1); pointer-events: none; }
.country-panel-visible { transform: translateY(0); pointer-events: auto; }
.panel-header { display: flex; flex-direction: row; align-items: center; padding: 28rpx 32rpx 20rpx; background: #fff; border-bottom: 1rpx solid #e8edf2; }
.search-box { flex: 1; position: relative; display: flex; flex-direction: row; align-items: center; background: #f0f4f8; border-radius: 20rpx; height: 80rpx; padding: 0 28rpx; }
.search-icon { font-size: 30rpx; margin-right: 12rpx; }
.search-input { flex: 1; height: 80rpx; font-size: 28rpx; color: #2c3e50; background: transparent; }
.search-placeholder { color: #a0aec0; font-size: 28rpx; }
.panel-close { width: 72rpx; height: 72rpx; border-radius: 16rpx; background: #f0f4f8; display: flex; align-items: center; justify-content: center; margin-left: 20rpx; }
.panel-close-active { background: #e2e8f0; }
.panel-close-text { font-size: 32rpx; color: #6b8299; }
.country-list { flex: 1; padding: 12rpx 0; }
.country-item { display: flex; flex-direction: row; align-items: center; padding: 28rpx 40rpx; }
.country-item-hover { background: #dfe9f5; }
.country-item-active { background: #eef4fb; }
.country-item-code { font-size: 26rpx; font-weight: 700; color: #4a7aad; width: 60rpx; margin-right: 20rpx; flex-shrink: 0; }
.country-item-name { flex: 1; font-size: 30rpx; color: #2c3e50; font-weight: 500; }
.country-item-dial { font-size: 28rpx; color: #718096; font-weight: 500; min-width: 100rpx; text-align: right; }
.country-item-check { font-size: 32rpx; color: #2b7de9; font-weight: 700; margin-left: 16rpx; width: 40rpx; text-align: center; flex-shrink: 0; }
.no-result { padding: 80rpx 40rpx; text-align: center; }
.no-result-text { color: #a0aec0; font-size: 28rpx; }
.card-container { flex: 1; display: flex; align-items: flex-start; justify-content: center; padding: 40rpx 40rpx 60rpx; }
.login-card { background: #fff; border-radius: 40rpx; padding: 64rpx 52rpx 48rpx; width: 100%; box-shadow: 0 16rpx 80rpx rgba(0,0,0,0.08), 0 2rpx 6rpx rgba(0,0,0,0.04); }
.logo { display: flex; justify-content: center; margin-bottom: 56rpx; }
.logo-img { width: 180rpx; height: 180rpx; border-radius: 40rpx; }
.logo-box { background: #0d1f3c; border-radius: 24rpx; padding: 20rpx 36rpx; display: flex; flex-direction: row; align-items: center; }
.logo-bracket { color: #3d8bfd; font-weight: 900; font-size: 44rpx; font-family: 'Courier New', Courier, monospace; margin-right: 2rpx; }
.logo-num { color: #4a9eff; font-weight: 700; font-size: 44rpx; font-family: 'Courier New', Courier, monospace; letter-spacing: 1rpx; }
.logo-dotcom { color: #7bb8ff; font-weight: 500; font-size: 32rpx; font-family: 'Courier New', Courier, monospace; letter-spacing: 0.6rpx; }
.tabs { display: flex; flex-direction: row; margin-bottom: 48rpx; position: relative; }
.tab { flex: 1; text-align: center; padding: 20rpx 0 24rpx; }
.tab-text { font-size: 28rpx; font-weight: 500; color: #94a3b8; }
.tab-text-active { color: #2b7de9; font-weight: 600; }
.tab-underline { position: absolute; bottom: 0; height: 5rpx; width: 50%; background: #2b7de9; border-radius: 4rpx; transition: transform 0.3s cubic-bezier(0.22,1,0.36,1); }
.form { margin-bottom: 40rpx; }
.input-group { margin-bottom: 28rpx; }
.input-wrapper { display: flex; flex-direction: row; align-items: center; height: 92rpx; border: 3rpx solid #e2e8f0; border-radius: 20rpx; background: #fff; overflow: hidden; }
.input-prefix { width: 116rpx; height: 92rpx; display: flex; align-items: center; justify-content: center; border-right: 3rpx solid #e2e8f0; background: #f8fafc; }
.input-prefix-text { color: #64748b; font-size: 28rpx; font-weight: 600; }
.input-prefix-input { width: 100%; height: 92rpx; text-align: center; color: #64748b; font-size: 28rpx; font-weight: 600; background: transparent; padding: 0; }
.input-field { flex: 1; height: 92rpx; padding: 0 28rpx; font-size: 30rpx; color: #2c3e50; background: transparent; }
.input-field-suffix { padding-right: 12rpx; }
.input-placeholder { color: #b0bec5; font-size: 30rpx; }
.input-suffix-btn { height: 68rpx; padding: 0 24rpx; border-radius: 16rpx; background: #2b7de9; display: flex; align-items: center; justify-content: center; margin-right: 12rpx; }
.input-suffix-btn-disabled { background: #94b8e8; opacity: 0.85; }
.input-suffix-btn-text { color: #fff; font-size: 24rpx; font-weight: 600; white-space: nowrap; }
.btn-primary { width: 100%; height: 92rpx; background: #0a1628; border-radius: 20rpx; display: flex; align-items: center; justify-content: center; margin-bottom: 24rpx; }
.btn-primary-active { opacity: 0.85; transform: scale(0.985); }
.btn-primary-text { color: #fff; font-size: 32rpx; font-weight: 600; letter-spacing: 0.6rpx; }
.btn-secondary { width: 100%; height: 88rpx; background: transparent; border: 3rpx solid #2b7de9; border-radius: 20rpx; display: flex; align-items: center; justify-content: center; margin-bottom: 40rpx; }
.btn-secondary-active { background: #f0f6fc; transform: scale(0.985); }
.btn-secondary-text { color: #2b7de9; font-size: 28rpx; font-weight: 600; }
.policy-block { margin-bottom: 16rpx; padding: 0 8rpx; }
.policy-row { display: flex; flex-direction: row; align-items: flex-start; gap: 12rpx; }
.policy-check {
  width: 32rpx;
  height: 32rpx;
  margin-top: 4rpx;
  border: 2rpx solid #2b7de9;
  border-radius: 6rpx;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.policy-check.checked { background: #2b7de9; }
.policy-check-mark { color: #FFFFFF; font-size: 22rpx; font-weight: 800; line-height: 1; }
.policy-copy { flex: 1; min-width: 0; display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; }
.policy-copy-text { font-size: 22rpx; color: #5a6573; line-height: 1.5; }
.footer-link { font-size: 22rpx; color: #2b7de9; text-decoration: underline; line-height: 1.5; margin: 0 4rpx; }
.version { text-align: center; }
.version-text { font-size: 22rpx; color: #b0bec5; padding: 8rpx 20rpx; cursor: pointer; user-select: none; -webkit-user-select: none; }
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.order-modal { width: 640rpx; max-height: 70vh; background: #fff; border-radius: 24rpx; overflow: hidden; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 30rpx; border-bottom: 1rpx solid #e0e0e0; }
.modal-title { font-size: 32rpx; font-weight: bold; color: #333; }
.close-btn { font-size: 36rpx; color: #999; width: 60rpx; height: 60rpx; display: flex; align-items: center; justify-content: center; }
.order-list-modal { max-height: 60vh; padding: 0 24rpx 24rpx; }
.order-item { display: flex; align-items: center; padding: 24rpx 16rpx; border-bottom: 1rpx solid #f0f0f0; }
.order-item:last-child { border-bottom: none; }
.order-thumb { width: 100rpx; height: 100rpx; border-radius: 12rpx; background: #f8f8f8; flex-shrink: 0; margin-right: 20rpx; }
.order-info { flex: 1; display: flex; flex-direction: column; }
.order-id { font-size: 24rpx; color: #333; margin-bottom: 8rpx; word-break: break-all; }
.order-arrow { font-size: 40rpx; color: #ccc; flex-shrink: 0; margin-left: 10rpx; }

/* 【测试用】当前端中文标识样式，上线前可删除 */
.debug-mode-tag {
  margin: 0 auto 16rpx;
  padding: 8rpx 32rpx;
  background: #ff3b30;
  color: #fff;
  font-size: 30rpx;
  font-weight: bold;
  border-radius: 12rpx;
  text-align: center;
  width: fit-content;
}

/* 登录页底部企业备案与注册信息 */
.login-footer {
  margin-top: auto;
  padding: 32rpx 32rpx 48rpx;
  background: rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-top: 1px solid rgba(255, 255, 255, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-footer-inner {
  max-width: 1000px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12rpx;
}

.login-company-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16rpx;
}

.login-company-cn {
  font-size: 26rpx;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.5rpx;
}

.login-company-divider {
  font-size: 24rpx;
  color: #94a3b8;
}

.login-company-en {
  font-size: 24rpx;
  font-weight: 600;
  color: #334155;
  letter-spacing: 0.5rpx;
}

.login-company-code {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  background: rgba(43, 125, 233, 0.1);
  border: 1px solid rgba(43, 125, 233, 0.25);
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
}

.code-label {
  font-size: 22rpx;
  color: #2b7de9;
  font-weight: 600;
}

.code-value {
  font-size: 22rpx;
  color: #0f172a;
  font-weight: 700;
  font-family: monospace;
}

.login-address-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8rpx;
  font-size: 22rpx;
  line-height: 1.5;
}

.login-addr-icon {
  font-size: 22rpx;
}

.login-addr-label {
  font-size: 22rpx;
  color: #64748b;
  font-weight: 500;
}

.login-addr-text {
  font-size: 22rpx;
  color: #475569;
  font-weight: 500;
  word-break: break-word;
}

.login-copyright {
  font-size: 20rpx;
  color: #94a3b8;
  margin-top: 4rpx;
}

@media screen and (max-width: 750px) {
  .login-company-row {
    flex-direction: column;
    gap: 8rpx;
  }
  .login-company-divider {
    display: none;
  }
  .login-footer {
    padding: 24rpx 20rpx 36rpx;
  }
}
</style>

<style scoped>
/* 平台公告（固定在登录卡片下方区域） */
.th-notice-bar {
  display: flex;
  align-items: center;
  background: rgba(255, 251, 224, 0.95);
  height: 64rpx;
  padding: 0 20rpx;
  overflow: hidden;
  width: calc(100% - 80rpx);
  margin: 0 40rpx 40rpx;
  box-sizing: border-box;
  border-radius: 12rpx;
}
.th-notice-icon {
  width: 36rpx;
  flex-shrink: 0;
  margin-right: 16rpx;
}
.th-notice-text-wrap {
  flex: 1;
  overflow: hidden;
}
.th-notice-text {
  font-size: 24rpx;
  color: #b8860b;
  white-space: nowrap;
  display: block;
  animation: thNoticeScroll 14s linear infinite;
}
@keyframes thNoticeScroll {
  0%   { transform: translateX(0); }
  15%  { transform: translateX(0); }
  90%  { transform: translateX(-60%); }
  100% { transform: translateX(-60%); }
}
.th-notice-close {
  flex-shrink: 0;
  margin-left: 16rpx;
  font-size: 26rpx;
  color: #b8860b;
  padding: 0 8rpx;
  line-height: 64rpx;
}

/* 协议弹窗 */
.agreement-modal { background: #fff; border-radius: 24rpx; width: 88%; max-height: 80vh; display: flex; flex-direction: column; overflow: hidden; }
.agreement-content { flex: 1; padding: 32rpx 40rpx; max-height: 56vh; }
.agreement-text { font-size: 26rpx; color: #444; line-height: 1.8; white-space: pre-wrap; }
.agreement-footer { padding: 24rpx 40rpx; border-top: 1rpx solid #f0f0f0; }
</style>
