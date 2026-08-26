<template>
  <view class="order_page">
    <!-- 平台公告 -->
    <view v-if="noticeList.length > 0 && !noticeClosed" class="th-notice-bar">
      <image class="th-notice-icon" src="/static/images/tz.png" mode="widthFix" />
      <view class="th-notice-text-wrap">
        <text class="th-notice-text">{{ noticeAllText }}</text>
      </view>
      <view class="th-notice-close" @click.stop="noticeClosed = true">✕</view>
    </view>

    <!-- 商品卡片 -->
    <view class="card">
      <view class="goods_row">
        <view class="goods_img_wrap">
          <image v-if="orderData.returnData.goods_order_thumbnail"
            :src="'https://zulinpw.oss-ap-southeast-1.aliyuncs.com/' + orderData.returnData.goods_order_thumbnail"
            mode="aspectFit" class="goods_img" />
          <image v-else src="/static/aidex/images/iphone_mock.svg" mode="aspectFit" class="goods_img" />
        </view>
        <view class="goods_info">
          <view class="goods_name_row">
            <view class="goods_tag">{{$thu('order.goodsTag')}}</view>
            <!-- 原写法（临时方案恢复时启用）：<view class="goods_name">{{orderData.returnData.goods_name}}</view> -->
            <view class="goods_name">{{displayGoodsName(orderData.returnData.goods_name)}}</view>
          </view>
          <view class="goods_spec">{{$thu('order.spec')}}：{{orderData.returnData.goods_spec || $thu('order.specDefault')}}</view>
          <view class="goods_price">{{$thu('order.downPayment')}}：{{currencySymbol}}{{orderData.returnData.order_gross_rent}}</view>
          <view class="goods_price">{{$thu('order.installment')}}：{{currencySymbol}}{{orderData.returnData.order_gross_rent}}/{{$thu('order.month')}}</view>
        </view>
      </view>
    </view>

    <!-- 分期付款详情 -->
    <view class="card">
      <view class="card_header">
        <view class="card_title_bar"></view>
        <view class="card_title">{{$thu('order.installmentAmount')}}</view>
        <view class="card_more" @click="jumpBill">
          <view>{{$thu('order.viewMore')}}</view>
          <view class="card_more_arrow">›</view>
        </view>
      </view>
      <view class="info_row">
        <view class="info_label">{{$thu('order.repaymentDate')}}</view>
        <view class="info_value">{{targetStage.repayment_time}}</view>
      </view>
      <view class="info_line"></view>
      <view class="info_row">
        <view class="info_label">{{$thu('order.applyInstallment')}}</view>
        <view class="info_value">{{currencySymbol}}{{targetStage.pay_amount || targetStage.monthly_rent}}<text v-if="!hideServiceFee && targetStage.bill_service_fee && Number(targetStage.bill_service_fee) > 0" class="service-fee-inline">({{$thu('bill.serviceFee')}} {{currencySymbol}}{{targetStage.bill_service_fee}})</text></view>
      </view>
      <view class="info_line"></view>
      <view class="info_row">
        <view class="info_label">{{$thu('order.status')}}</view>
        <view class="info_value info_pending pay-btn" @click="openPaymentMethodSelector(targetStage)">{{$thu('order.pending')}}</view>
      </view>
      <view class="info_line"></view>
      <!-- 已付款提示栏 -->
      <view class="paid-tip-row">
        <text class="paid-tip-text">{{$thu('order.paidTip')}}</text>
        <view class="paid-tip-btn" @click="showPayQrcode">{{$thu('order.generateQrcode')}}</view>
      </view>
    </view>

    <!-- 订单详情 -->
    <view class="card">
      <view class="card_header">
        <view class="card_title_bar"></view>
        <view class="card_title">{{$thu('order.title')}}</view>
      </view>
      <view class="info_row">
        <view class="info_label">{{$thu('order.orderNumber')}}</view>
        <view class="info_value info_value_sm">{{orderData.returnData.order_id}}</view>
      </view>
      <view class="info_line"></view>
      <view class="info_row">
        <view class="info_label">{{$thu('order.name')}}</view>
        <view class="info_value">{{currencySymbol}}{{orderData.returnData.order_gross_rent}}</view>
      </view>
      <view class="info_line"></view>
      <view class="info_row">
        <view class="info_label">{{$thu('order.orderStartTime')}}</view>
        <view class="info_value">{{orderData.returnData.order_create_time1}}</view>
      </view>
      <view class="info_line" v-if="orderData.returnData.address"></view>
      <view class="info_row info_row_top" v-if="orderData.returnData.address">
        <view class="info_label">{{$thu('order.shippingAddress')}}</view>
        <view class="info_value info_value_wrap">{{orderData.returnData.address}}</view>
      </view>
      <view class="info_line" v-if="orderData.returnData.shop_address"></view>
      <view class="info_row info_row_top" v-if="orderData.returnData.shop_address">
        <view class="info_label">{{$thu('order.storeAddress')}}</view>
        <view class="info_value info_value_wrap">{{orderData.returnData.shop_address}}</view>
      </view>
    </view>

    <!-- 联系客服按钮（暂时隐藏） -->
    <!-- <view class="contact-service-card">
      <view class="contact-service-btn" @click="goChat">
        <text class="contact-service-icon">💬</text>
        <text class="contact-service-text">{{ $thu ? $thu('order.contactService') : '联系客服' }}</text>
      </view>
    </view> -->

    <!-- 底部客服（中国端隐藏） -->
    <view v-if="!isCnMode" class="order_bottom">
      <view>{{$thu('order.servicePhone')}}</view>
      <view>{{$thu('order.serviceHours')}}</view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-btn" hover-class="logout-btn-active" @click="handleLogout">
      <text class="logout-btn-text">{{$thu('order.logout')}}</text>
    </view>

    <!-- 二维码弹窗 -->
    <view v-if="showQrcode" class="qr-overlay" @click.self="showQrcode = false">
      <view class="qr-modal">
        <view class="qr-modal-title">{{$thu('order.generateQrcode')}}</view>
        <view class="qr-modal-tip">{{$thu('order.qrcodeTip')}}</view>
        <view class="qr-code-wrap">
          <uv-qrcode ref="qrcodeRef" :value="qrcodeUrl" :size="220" :show-loading="true"></uv-qrcode>
        </view>
        <text class="qr-url-text" selectable>{{ qrcodeUrl }}</text>
        <view class="qr-modal-save" @click="saveQrcode">{{$thu('order.saveToAlbum')}}</view>
        <view class="qr-modal-close" @click="showQrcode = false">{{$thu('order.close')}}</view>
      </view>
    </view>

    <!-- 支付方式选择弹窗 -->
    <view v-if="showPaymentMethodSelector" class="modal-overlay" @click="showPaymentMethodSelector = false">
      <view class="payment-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{$thu('bill.selectPaymentMethod')}}</text>
          <text class="modal-close" @click="showPaymentMethodSelector = false">✕</text>
        </view>
        <!-- 本次还款金额提示 -->
        <view class="pay-amount-hint">
          <text class="pay-amount-hint-text">{{ payHintText }}</text>
          <text v-if="!hideServiceFee && payServiceFee > 0" class="pay-amount-fee">{{ payServiceFeeText }}</text>
          <text v-if="!hideServiceFee && payServiceFee > 0" class="pay-amount-total">{{ payTotalText }}</text>
          <text v-if="!hideServiceFee && isFeeEstimated" class="pay-amount-note">{{ feeEstimateNote }}</text>
        </view>
        <view class="payment-list">
          <view
            v-for="(m, i) in paymentMethods"
            :key="i"
            class="payment-item"
            @click="confirmPaymentMethod(m)"
          >
            <view class="payment-icon" :style="m.logoUrl ? {} : { backgroundColor: m.color }">
              <image v-if="m.logoUrl" :src="m.logoUrl" class="payment-icon-img" mode="aspectFit" />
              <text v-else class="payment-icon-text">{{ m.abbr }}</text>
            </view>
            <text class="payment-name">{{ m.name }}</text>
            <text class="payment-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 还款方式选择弹窗（全额还款 / 部分还款） -->
    <view v-if="showRepayTypeSelector" class="modal-overlay">
      <view class="payment-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{$thu('order.selectRepayType')}}</text>
          <text class="modal-close" @click="showRepayTypeSelector = false">✕</text>
        </view>
        <view class="payment-list">
          <view class="repay-type-item" @click="selectRepayType('full')">
            <text class="repay-type-name">{{$thu('order.fullRepay')}}</text>
            <text class="payment-arrow">›</text>
          </view>
          <view class="repay-type-item" @click="selectRepayType('partial')">
            <text class="repay-type-name">{{$thu('order.partialRepay')}}</text>
            <text class="payment-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 部分还款金额输入弹窗 -->
    <view v-if="showPartialAmountModal" class="modal-overlay">
      <view class="payment-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{$thu('order.inputRepayAmount')}}</text>
          <text class="modal-close" @click="showPartialAmountModal = false">✕</text>
        </view>
        <view class="partial-body">
          <view class="partial-input-wrap">
            <text class="partial-currency">{{currencySymbol}}</text>
            <input
              class="partial-input"
              type="digit"
              v-model="partialAmount"
              :placeholder="$thu('order.repayAmountPlaceholder')"
              placeholder-class="partial-input-ph"
            />
          </view>
          <text class="partial-min-tip">{{ partialMinTipText }}</text>
          <view v-if="!hideServiceFee && Number(partialAmount) > 0 && payServiceFee > 0" class="partial-fee-preview">
            <text class="partial-fee-line">{{ payServiceFeeText }}</text>
            <text class="partial-fee-line partial-fee-total">{{ payTotalText }}</text>
            <text class="partial-fee-note">{{ feeEstimateNote }}</text>
          </view>
          <view class="partial-btns">
            <view class="partial-btn partial-btn-cancel" @click="showPartialAmountModal = false">{{$thu('order.cancel')}}</view>
            <view class="partial-btn partial-btn-confirm" @click="confirmPartialAmount">{{$thu('order.confirm')}}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 自定义提示浮层（层级最高，不会被弹窗遮挡） -->
    <view v-if="tipVisible" class="custom-tip">
      <view class="custom-tip-card">
        <view class="custom-tip-icon-wrap">
          <text class="custom-tip-icon">!</text>
        </view>
        <text class="custom-tip-text">{{ tipText }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { t as $thu, getLocale, setLocale, registerLocaleChangeCallback } from "@/i18n_th_user.js";
import utils from "@/common_th_user/api/request.js";

export default {
  data() {
    return {
      currentLocale: getLocale(),
      noticeList: [],
      noticeClosed: false,
      orderData: { returnData: { goods_name: '', goods_order_thumbnail: '', order_gross_rent: '', order_id: '', order_create_time1: '', stages: [] } },
      targetStage: {},
      showQrcode: false,
      qrcodeUrl: '',
      showPaymentMethodSelector: false,
      currentPaymentBill: null,
      // 还款方式选择弹窗
      showRepayTypeSelector: false,
      // 部分还款金额输入弹窗
      showPartialAmountModal: false,
      partialAmount: '',
      // 自定义提示浮层
      tipVisible: false,
      tipText: '',
      tipTimer: null,
      // 本次还款方式：full=全额，partial=部分
      repayType: 'full',
      // 接口返回的手续费率（bill_service_fee_ratio，单位%），用于部分还款预估手续费
      billServiceFeeRatio: 0,
      // 接口返回的支付方式列表，动态渲染
      paymentMethods: [],
      // 全局隐藏手续费展示（false=正常显示）
      hideServiceFee: false,
      // 中国端（app_mode === 'cn'）隐藏客服电话
      isCnMode: false,
      // method_code → 本地兜底配置（后端暂无图片时使用）
      paymentMethodFallback: {
        PROMPT_PAY: { abbr: 'PP', color: '#1E4D92' },
        TRUE_MONEY:  { abbr: 'TM', color: '#FF6600' },
        SHOPEEPAY:   { abbr: 'SP', color: '#EE4D2D' },
        LINE_PAY:    { abbr: 'LP', color: '#00B900' },
      }
    }
  },
  onShow() {
    this.getOrderInfo();
    this.getIntlPaymentMethods();
    this.getPlatformNotice();
  },
  created() {
    registerLocaleChangeCallback((newLocale) => { this.currentLocale = newLocale; });
    // 中国端隐藏客服电话
    this.isCnMode = uni.getStorageSync('app_mode') === 'cn';
  },
  computed: {
    noticeAllText() {
      return this.noticeList.map(item => item.title + (item.content ? '：' + item.content : '')).join('　　');
    },
    currencySymbol() {
      const symbols = { th: '฿', kz: '₸', ru: '₽' };
      return symbols[getLocale()] || '฿';
    },
    // 当期应还总额（部分还款金额须小于此值）
    currentRepayAmount() {
      const s = this.currentPaymentBill || this.targetStage || {};
      return Number(s.total_pay || s.pay_amount || s.monthly_rent || 0) || 0;
    },
    // 根账单月租（部分还款最低金额按此计算）
    monthlyRentAmount() {
      const s = this.currentPaymentBill || this.targetStage || {};
      return Number(s.monthly_rent || s.pay_amount || 0) || 0;
    },
    // 当期账单手续费（后端返回的精确值，全额还款时直接用）
    currentServiceFee() {
      const s = this.currentPaymentBill || this.targetStage || {};
      return Number(s.bill_service_fee || 0) || 0;
    },
    // 手续费费率：仅使用接口返回的 bill_service_fee_ratio（单位 %），
    // 接口无值时返回 0（不计手续费），不做反推
    serviceFeeRate() {
      if (this.billServiceFeeRatio > 0) {
        return this.billServiceFeeRatio / 100;
      }
      return 0;
    },
    // 部分还款最低金额 = 根账单 monthly_rent 的 30%，保留两位小数
    partialMinAmount() {
      return Math.round(this.monthlyRentAmount * 0.3 * 100) / 100;
    },
    // 部分还款最低金额提示文案
    partialMinTipText() {
      return $thu('order.minRepayTip', { min: this.currencySymbol + this.partialMinAmount });
    },
    // 支付弹窗「本次还款金额（租金部分）」：全额=当期应还，部分=输入金额
    payHintAmount() {
      if (this.repayType === 'partial') {
        return Number(this.partialAmount) || 0;
      }
      return this.currentRepayAmount;
    },
    // 本次手续费：全额=当期手续费精确值；部分=输入金额×反推费率（预估）
    payServiceFee() {
      if (this.repayType === 'partial') {
        const amount = Number(this.partialAmount) || 0;
        return Math.round(amount * this.serviceFeeRate * 100) / 100;
      }
      return this.currentServiceFee;
    },
    // 合计支付 = 还款金额 + 手续费
    payTotalAmount() {
      return Math.round((this.payHintAmount + this.payServiceFee) * 100) / 100;
    },
    // 部分还款时手续费为预估值，需提示以收银台为准
    isFeeEstimated() {
      return this.repayType === 'partial' && this.payServiceFee > 0;
    },
    payHintText() {
      return $thu('order.payAmountHint', { amount: this.currencySymbol + this.payHintAmount });
    },
    payServiceFeeText() {
      return $thu('order.payServiceFee', { fee: this.currencySymbol + this.payServiceFee });
    },
    payTotalText() {
      return $thu('order.payTotalAmount', { total: this.currencySymbol + this.payTotalAmount });
    },
    feeEstimateNote() {
      return $thu('order.feeEstimateNote');
    }
  },
  methods: {
    $thu(key, params) { return $thu(key, params); },
    // 【临时方案】订单设备名统一展示为「设备名称（AI写作助手）」；已含括号则不重复拼接
    displayGoodsName(name) {
      const phone = (name || '').trim();
      if (!phone) return phone;
      if (phone.includes('(') || phone.includes('（')) return phone;
      return `${phone}（AI写作助手）`;
    },
    // 自定义提示浮层：层级最高，保证在弹窗之上可见
    showTip(text, duration = 2500) {
      this.tipText = text;
      this.tipVisible = true;
      if (this.tipTimer) clearTimeout(this.tipTimer);
      this.tipTimer = setTimeout(() => { this.tipVisible = false; }, duration);
    },
    getPlatformNotice() {
      utils.request({
        url: 'api/platformNoticeList',
        method: 'POST',
        data: {}
      }).then(res => {
        if (res && String(res.status) === '1001' && res.data && Array.isArray(res.data.list) && res.data.list.length > 0) {
          this.noticeList = res.data.list;
        }
      }).catch(() => {});
    },
    async getIntlPaymentMethods() {
      // 支付方式按端（区域）区分缓存，先用缓存即时渲染，避免打开弹窗时列表空白等接口
      const cacheKey = 'intl_payment_methods_' + (uni.getStorageSync('app_mode') || '');
      try {
        const cached = uni.getStorageSync(cacheKey);
        if (Array.isArray(cached) && cached.length > 0) this.paymentMethods = cached;
      } catch (e) {}
      try {
        const res = await utils.request({
          url: 'order/intlPaymentMethodList',
          method: 'POST',
          data: {},
          loading: false,
        });
        if (res && (res.status == 1001 || res.code == 1001) && Array.isArray(res.data) && res.data.length > 0) {
          this.paymentMethods = res.data.map(item => {
            const fallback = this.paymentMethodFallback[item.method_code] || { abbr: item.method_code.slice(0, 2).toUpperCase(), color: '#888888' };
            return {
              value: item.method_code,
              name: item.method_name,
              abbr: fallback.abbr,
              color: fallback.color,
              logoUrl: item.method_logo_url || '',
              sort_order: item.sort_order,
              // 支付渠道：DukPay 走 thaOrderStagePay，GlodraPay 走 glodraOrderStagePay
              pay_channel: item.pay_channel || '',
            };
          }).sort((a, b) => a.sort_order - b.sort_order);
          // 更新缓存，供下次进入即时渲染
          try { uni.setStorageSync(cacheKey, this.paymentMethods); } catch (e) {}
        }
      } catch (err) {
      }
    },
    async getOrderInfo() {
      try {
        const uId = uni.getStorageSync('user_id')
        const oId = uni.getStorageSync('order_id')
        const lPhone = uni.getStorageSync('login_phone')
        const isTest = uId === '123456' || oId === 'DEMO123456' || lPhone === '123456' ||
          uId === '88889999' || oId === 'DEMO88889999' || lPhone === '88889999'

        if (isTest) {
          this.orderData = {
            returnData: {
              goods_name: 'iPhone 16 Pro Max',
              goods_order_thumbnail: '',
              order_gross_rent: '20000',
              order_id: oId || 'DEMO123456',
              order_create_time1: '2026-08-26 10:00:00',
              stages: [
                { id: 1, repayment_time: '2026-09-26', monthly_rent: '20000', bill_service_fee: 0, fq_status: 1 },
                { id: 2, repayment_time: '2026-10-26', monthly_rent: '20000', bill_service_fee: 0, fq_status: 1 }
              ]
            }
          };
          return;
        }

        const res = await utils.request({ url: "order/order", method: "POST", data: { order_id: uni.getStorageSync("order_id"), zm_user_id: uni.getStorageSync("user_id"), sign: "clzj" } });
        if (res.code == 1001 && res.data && res.data.returnData) {
          this.orderData = res.data;
          const rd = this.orderData.returnData;
          // 读取接口手续费率（单位 %，如 5 代表 5%）
          if (rd.bill_service_fee_ratio && Number(rd.bill_service_fee_ratio) > 0) {
            this.billServiceFeeRatio = Number(rd.bill_service_fee_ratio);
          }
          // 优先使用 order_stages（cerificationCodeOrder 返回格式）
          if ((!rd.stages || rd.stages.length === 0) && rd.order_stages && rd.order_stages.length > 0) {
            rd.stages = rd.order_stages;
          }
          // stages 仍为空时，用 stagePayPlanList 转换
          if ((!rd.stages || rd.stages.length === 0) && rd.stagePayPlanList && rd.stagePayPlanList.length > 0) {
            const planList = rd.stagePayPlanList[0].stagePayPlanInfoList || [];
            rd.stages = planList.map((p, i) => ({
              id: p.planPayNo || (i + 1),
              repayment_time: p.planPayTime ? p.planPayTime.split(' ')[0] : '',
              monthly_rent: p.planPayPrice || '0',
              bill_service_fee: p.planServiceFee || p.serviceFee || p.service_fee || 0,
              fq_status: 1
            }));
          }
          // 兼容后端字段命名差异，统一映射到 bill_service_fee
          if (rd.stages && rd.stages.length > 0) {
            rd.stages.forEach(s => {
              if (!s.bill_service_fee) {
                s.bill_service_fee = s.service_fee || s.stage_service_fee || s.serviceFee || s.handlingFee || 0;
              }
            });
          }
        }
        for (let i = 0; i < this.orderData.returnData.stages.length; i++) {
          if (this.orderData.returnData.stages[i].fq_status != 2) { this.targetStage = this.orderData.returnData.stages[i]; break; }
        }
      } catch (err) { }
    },
    jumpBill() { uni.navigateTo({ url: "/pages/intl_user/bill/bill" }); },
    goChat() {
      uni.navigateTo({ url: '/pages/intl_user/message/message' })
    },
    openPaymentMethodSelector(item) {
      if (!item || !item.id) return;
      // 哈萨克斯坦端暂不支持在线支付
      if (uni.getStorageSync('app_mode') === 'kz_user') {
        uni.showToast({ title: this.$thu('bill.kzPayTip') || '功能正在开发中，请联系线下还款', icon: 'none', duration: 3000 });
        return;
      }
      this.currentPaymentBill = item;
      // 先弹出还款方式选择（全额 / 部分）
      this.repayType = 'full';
      this.partialAmount = '';
      this.showRepayTypeSelector = true;
    },
    // 选择还款方式：全额直接进支付方式弹窗，部分先输入金额
    selectRepayType(type) {
      this.repayType = type;
      this.showRepayTypeSelector = false;
      if (type === 'full') {
        this.showPaymentMethodSelector = true;
      } else {
        this.partialAmount = '';
        this.showPartialAmountModal = true;
      }
    },
    // 确认部分还款金额：须 ≥ 根账单月租的 30%，且 < 当期应还总额
    confirmPartialAmount() {
      const amount = Number(this.partialAmount);
      if (!amount || amount <= 0 || isNaN(amount)) {
        this.showTip($thu('order.amountInvalid'));
        return;
      }
      if (amount < this.partialMinAmount) {
        this.showTip(this.partialMinTipText);
        return;
      }
      // 部分还款金额须小于当期应还总额，否则应走全额还款
      if (this.currentRepayAmount > 0 && amount >= this.currentRepayAmount) {
        this.showTip($thu('order.maxRepayTip', { max: this.currencySymbol + this.currentRepayAmount }));
        return;
      }
      // 金额合法，进入支付方式选择
      this.showPartialAmountModal = false;
      this.showPaymentMethodSelector = true;
    },
    confirmPaymentMethod(method) {
      this.showPaymentMethodSelector = false;
      // 兼容传入对象或纯字符串
      const payValue = (method && typeof method === 'object') ? method.value : method;
      const payChannel = (method && typeof method === 'object') ? method.pay_channel : '';
      this.handlePayment(this.currentPaymentBill, payValue, payChannel);
    },
    async handlePayment(item, paymentMethod, payChannel) {
      // iOS Safari 弹窗策略：必须在点击手势同步栈内先开空白页占位，await 后再重定向
      let payWindow = null;
      // #ifdef H5
      payWindow = window.open('', '_blank');
      // #endif
      uni.showLoading({ title: this.$thu('order.processing') || '处理中...', mask: true });
      try {
        let reqUrl, payData;
        if (this.repayType === 'partial') {
          // 部分还款：按支付渠道 pay_channel 决定接口
          // GlodraPay → glodraPartialRepaymentPay；DukPay(默认) → partialRepaymentPay
          reqUrl = payChannel === 'GlodraPay' ? "order/glodraPartialRepaymentPay" : "order/partialRepaymentPay";
          payData = {
            order_id: uni.getStorageSync("order_id"),
            stages_id: item.id,
            money: Number(this.partialAmount),
            payment_method: paymentMethod,
            pay_channel: payChannel || 'DukPay',
            billType: 2
          };
        } else {
          // 全额还款：按支付渠道 pay_channel 决定接口
          // GlodraPay → glodraOrderStagePay；DukPay(默认) → thaOrderStagePay
          reqUrl = payChannel === 'GlodraPay' ? "order/glodraOrderStagePay" : "order/thaOrderStagePay";
          payData = {
            order_id: uni.getStorageSync("order_id"),
            stages_id: item.id,
            payment_method: paymentMethod,
            pay_channel: payChannel || 'DukPay',
            billType: 2
          };
        }
        const res = await utils.request({
          url: reqUrl,
          method: "POST",
          data: payData,
          header: { 'content-type': 'application/json', 'platform': uni.getStorageSync("platform") || '' }
        });
        uni.hideLoading();
        if ((res.status == "1001" || res.code == 1001) && res.data && res.data.checkoutUrl) {
          const url = res.data.checkoutUrl;
          // #ifdef APP-PLUS
          plus.runtime.openURL(url);
          // #endif
          // #ifdef H5
          if (payWindow) {
            payWindow.location.href = url;
          } else {
            window.location.href = url;
          }
          // #endif
          // #ifndef APP-PLUS || H5
          uni.navigateTo({
            url: `/pages/intl_user/payment/index?checkoutUrl=${encodeURIComponent(url)}&order_id=${uni.getStorageSync("order_id")}&stages_id=${item.id}&payment_method=${paymentMethod}`
          });
          // #endif
        } else {
          // #ifdef H5
          if (payWindow) payWindow.close();
          // #endif
          uni.showToast({ title: res.msg || 'Payment failed', icon: 'none' });
        }
      } catch (err) {
        uni.hideLoading();
        // #ifdef H5
        if (payWindow) payWindow.close();
        // #endif
        uni.showToast({ title: 'Payment request failed', icon: 'none' });
      }
    },
    async showPayQrcode() {
      const orderId = uni.getStorageSync("order_id");
      const userId = uni.getStorageSync("user_id");
      try {
        const res = await utils.request({ url: "api/operationAdminUrl", method: "POST", data: {} });
        let baseUrl = '';
        if (res && (res.status == '1001' || res.code == 1001) && res.data && res.data.operation_admin_url) {
          baseUrl = String(res.data.operation_admin_url).replace(/\/+$/, '');
        }
        if (!baseUrl) {
          uni.showToast({ title: '获取地址失败，请重试', icon: 'none' });
          return;
        }
        this.qrcodeUrl = `${baseUrl}/admin/dist/#/pages/w_th/customerBill/customerBill?order_id=${orderId}&user_id=${userId}`;
      } catch (e) {
        uni.showToast({ title: '获取地址失败，请重试', icon: 'none' });
      }
      this.showQrcode = true;
    },
    // 保存二维码到相册
    saveQrcode() {
      const qr = this.$refs.qrcodeRef;
      if (!qr || typeof qr.save !== 'function') {
        uni.showToast({ title: this.$thu('order.saveFail'), icon: 'none' });
        return;
      }
      qr.save({
        success: () => { uni.showToast({ title: this.$thu('order.saveSuccess'), icon: 'none' }); },
        fail: () => { uni.showToast({ title: this.$thu('order.saveFail'), icon: 'none' }); }
      });
    },
    // 退出登录：清除本地登录缓存并返回登录页
    handleLogout() {
      uni.showModal({
        title: this.$thu('order.logout'),
        content: this.$thu('order.logoutConfirm'),
        confirmText: this.$thu('order.logout'),
        cancelText: this.$thu('order.cancel'),
        success: (res) => {
          if (!res.confirm) return;
          // 清除登录相关缓存（保留语言/国家等偏好设置）
          const keys = ['mdm_token', 'user_id', 'zm_user_id', 'order_id', 'platform', 'login_app_mode'];
          keys.forEach(k => { try { uni.removeStorageSync(k); } catch (e) {} });
          // 返回海外集合登录页
          uni.reLaunch({ url: '/pages/intl_user/logo/logo' });
        }
      });
    }
  }
}
</script>

<style scoped>
/* 平台公告栏 */
.th-notice-bar {
  display: flex;
  align-items: center;
  background: rgba(255, 251, 224, 0.95);
  height: 64rpx;
  padding: 0 20rpx 0 20rpx;
  overflow: hidden;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 16rpx;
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
  font-size: 26rpx;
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
  font-size: 28rpx;
  color: #b8860b;
  padding: 0 8rpx;
  line-height: 64rpx;
}

.order_page {
  padding: 20rpx 24rpx 120rpx;
  font-size: 28rpx;
  color: #333;
  background: #f2f4f7;
  min-height: 100vh;
}
.paid-tip-row {
  padding: 20rpx 0 4rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.paid-tip-text {
  font-size: 24rpx;
  color: #888;
  line-height: 1.6;
}
.paid-tip-btn {
  align-self: flex-start;
  background: #4D7CFE;
  color: #fff;
  font-size: 26rpx;
  padding: 14rpx 32rpx;
  border-radius: 40rpx;
}
.qr-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.qr-modal {
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx 36rpx;
  width: 580rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.qr-modal-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}
.qr-modal-tip {
  font-size: 24rpx;
  color: #888;
  text-align: center;
  line-height: 1.6;
  margin-bottom: 32rpx;
}
.qr-code-wrap {
  margin-bottom: 20rpx;
}
.qr-url-text {
  font-size: 20rpx;
  color: #999;
  word-break: break-all;
  text-align: center;
  padding: 0 20rpx;
  margin-bottom: 24rpx;
  line-height: 1.5;
}
.qr-modal-save {
  background: #4D7CFE;
  color: #fff;
  font-size: 28rpx;
  padding: 18rpx 80rpx;
  border-radius: 40rpx;
  margin-bottom: 16rpx;
}
.qr-modal-close {
  background: #f5f5f5;
  color: #666;
  font-size: 28rpx;
  padding: 18rpx 80rpx;
  border-radius: 40rpx;
}
.pay-btn {
  color: #4D7CFE;
  font-weight: bold;
}
/* 支付方式弹窗 - 与 bill.vue 一致 */
.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 9999;
}
.payment-modal {
  width: 650rpx; background: #fff; border-radius: 20rpx; overflow: hidden;
}
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 30rpx; border-bottom: 1rpx solid #eee;
}
.modal-title { font-size: 32rpx; font-weight: 600; color: #333; }
.modal-close { font-size: 36rpx; color: #999; }
/* 本次还款金额提示 */
.pay-amount-hint {
  padding: 24rpx 30rpx 0;
}
.pay-amount-hint-text {
  display: block;
  background: #eef3ff;
  color: #4D7CFE;
  font-size: 28rpx;
  font-weight: 600;
  text-align: center;
  padding: 18rpx 20rpx;
  border-radius: 12rpx;
  line-height: 1.5;
}
.pay-amount-fee {
  display: block;
  text-align: center;
  font-size: 24rpx;
  color: #666;
  margin-top: 12rpx;
}
.pay-amount-total {
  display: block;
  text-align: center;
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-top: 6rpx;
}
.pay-amount-note {
  display: block;
  text-align: center;
  font-size: 22rpx;
  color: #ff6b00;
  margin-top: 8rpx;
  line-height: 1.4;
}
/* 部分还款手续费预览 */
.partial-fee-preview {
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  background: #f8f9fa;
  border-radius: 12rpx;
}
.partial-fee-line {
  display: block;
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
}
.partial-fee-total {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}
.partial-fee-note {
  display: block;
  font-size: 22rpx;
  color: #ff6b00;
  margin-top: 6rpx;
  line-height: 1.4;
}
.payment-list { padding: 16rpx; }
.payment-item {
  display: flex; align-items: center;
  padding: 24rpx; margin-bottom: 12rpx;
  background: #f8f9fa; border-radius: 16rpx;
}
.payment-item:last-child { margin-bottom: 0; }
.payment-icon {
  width: 80rpx; height: 80rpx; border-radius: 20rpx;
  display: flex; align-items: center; justify-content: center;
  margin-right: 24rpx;
  box-shadow: 0 4rpx 10rpx rgba(0,0,0,0.15);
}
.payment-icon-text {
  font-size: 30rpx;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 1rpx;
  text-shadow: 0 1rpx 2rpx rgba(0,0,0,0.25);
}
.payment-icon-img {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
}
.payment-name { flex: 1; font-size: 30rpx; color: #333; font-weight: 500; }
.payment-arrow { font-size: 48rpx; color: #ccc; }
/* 还款方式选择项 */
.repay-type-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 32rpx 24rpx; margin-bottom: 12rpx;
  background: #f8f9fa; border-radius: 16rpx;
}
.repay-type-item:last-child { margin-bottom: 0; }
.repay-type-name { font-size: 30rpx; color: #333; font-weight: 500; }
/* 部分还款金额输入 */
.partial-body { padding: 36rpx 30rpx 40rpx; }
.partial-input-wrap {
  display: flex; align-items: center;
  border: 2rpx solid #e5e7eb; border-radius: 16rpx;
  padding: 0 24rpx; height: 96rpx;
}
.partial-currency { font-size: 36rpx; color: #333; font-weight: 600; margin-right: 12rpx; }
.partial-input { flex: 1; font-size: 32rpx; color: #333; height: 96rpx; }
.partial-input-ph { color: #bbb; font-size: 28rpx; }
.partial-min-tip { display: block; font-size: 24rpx; color: #ff6b00; margin-top: 16rpx; line-height: 1.5; }
.partial-btns { display: flex; gap: 24rpx; margin-top: 40rpx; }
.partial-btn {
  flex: 1; text-align: center; height: 84rpx; line-height: 84rpx;
  border-radius: 42rpx; font-size: 30rpx; font-weight: 500;
}
.partial-btn-cancel { background: #f2f3f5; color: #666; }
.partial-btn-confirm { background: #4D7CFE; color: #fff; }
/* 悬浮 Toast：层级高于弹窗，顶部居中滑入 */
.custom-tip {
  position: fixed;
  top: calc(env(safe-area-inset-top) + 48rpx);
  left: 0;
  right: 0;
  z-index: 99999;
  display: flex;
  justify-content: center;
  pointer-events: none;
  padding: 0 48rpx;
  animation: tipSlideIn 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.custom-tip-card {
  display: flex;
  align-items: flex-start;
  max-width: 620rpx;
  padding: 22rpx 28rpx;
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.12), 0 2rpx 8rpx rgba(245, 108, 108, 0.08);
  border: 1rpx solid rgba(245, 108, 108, 0.18);
}
.custom-tip-icon-wrap {
  flex-shrink: 0;
  width: 40rpx;
  height: 40rpx;
  margin-right: 16rpx;
  margin-top: 2rpx;
  border-radius: 50%;
  background: #f56c6c;
  display: flex;
  align-items: center;
  justify-content: center;
}
.custom-tip-icon {
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1;
}
.custom-tip-text {
  flex: 1;
  color: #333;
  font-size: 28rpx;
  line-height: 1.5;
  font-weight: 500;
}
@keyframes tipSlideIn {
  0%   { transform: translateY(-24rpx); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
}
.goods_row { display: flex; }
.goods_img_wrap { flex-shrink: 0; }
.goods_img { width: 160rpx; height: 160rpx; border-radius: 12rpx; background: #f8f8f8; }
.goods_info { flex: 1; margin-left: 20rpx; }
.goods_name_row { display: flex; align-items: center; margin-bottom: 6rpx; }
.goods_tag { background: #8B6914; color: #fff; font-size: 20rpx; padding: 2rpx 10rpx; border-radius: 6rpx; margin-right: 10rpx; }
.goods_name { font-size: 30rpx; font-weight: 600; color: #333; }
.goods_spec { font-size: 24rpx; color: #999; margin-bottom: 12rpx; }
.goods_price { font-size: 26rpx; color: #4D7CFE; line-height: 40rpx; }

.card_header { display: flex; align-items: center; margin-bottom: 16rpx; }
.card_title_bar { width: 6rpx; height: 30rpx; background: #4D7CFE; border-radius: 3rpx; margin-right: 14rpx; }
.card_title { font-size: 30rpx; font-weight: 600; color: #333; flex: 1; }
.card_more { display: flex; align-items: center; font-size: 24rpx; color: #999; }
.card_more_arrow { font-size: 28rpx; margin-left: 4rpx; }

.info_row { display: flex; justify-content: space-between; align-items: center; padding: 16rpx 0; }
.info_row_top { align-items: flex-start; }
.info_line { height: 1rpx; background: #f0f0f0; }
.info_label { font-size: 28rpx; color: #333; flex-shrink: 0; }
.info_value { font-size: 28rpx; color: #333; flex: 1; text-align: right; margin-left: 20rpx; }
.info_value_sm { font-size: 24rpx; color: #666; }
.info_value_wrap { flex: 1; text-align: right; margin-left: 20rpx; }
.info_pending { color: #4D7CFE; }
.service-fee-inline {
  display: block;
  font-size: 22rpx;
  color: #999;
}

.order_bottom {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: #999;
  line-height: 44rpx;
}

/* 退出登录按钮 */
.logout-btn {
  margin: 8rpx 0 20rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1rpx solid #f0c2c2;
  border-radius: 44rpx;
}
.logout-btn-active {
  background: #fdf0f0;
}
.logout-btn-text {
  font-size: 30rpx;
  color: #e54d42;
  font-weight: 500;
}

/* 联系客服按钮 */
.contact-service-card {
  margin-bottom: 20rpx;
  display: flex;
  justify-content: center;
}
.contact-service-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #4D7CFE 0%, #6C8EFF 100%);
  border-radius: 44rpx;
  box-shadow: 0 8rpx 24rpx rgba(77, 124, 254, 0.35);
}
.contact-service-icon { font-size: 36rpx; margin-right: 12rpx; }
.contact-service-text { font-size: 32rpx; color: #fff; font-weight: 600; letter-spacing: 2rpx; }
</style>

