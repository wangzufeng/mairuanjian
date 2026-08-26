<template>
  <view class="bill-page">
    <!-- 导航栏 -->
    <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="navbar-content">
        <view class="navbar-back" @click="goBack">
          <text class="navbar-back-icon">‹</text>
        </view>
        <text class="navbar-title">{{ $thu ? $thu('bill.title') : '分期账单详情' }}</text>
        <view class="navbar-placeholder"></view>
      </view>
    </view>

    <!-- 账单列表 -->
    <view class="bill-list" :style="{ paddingTop: (statusBarHeight + 44 + 24) + 'px' }">
      <!-- 无账单提示 -->
      <view v-if="!orderData.returnData.stages || orderData.returnData.stages.length === 0" class="empty-bill">
        <text class="empty-bill-text">{{ $thu ? $thu('bill.empty') : '暂无账单' }}</text>
      </view>
      <view
        v-for="(item, index) in orderData.returnData.stages"
        :key="item.id"
        class="bill-card"
        :class="{ 'bill-card-paid': item.fq_status == 2 }"
      >
        <view class="bill-row">
          <text class="bill-label">{{ $thu ? $thu('bill.repaymentDate') : '账单日' }}</text>
          <text class="bill-value">{{ $thu ? $thu('ys.period', { current: index + 1, total: orderData.returnData.stages.length }) : `第${index+1}/${orderData.returnData.stages.length}期` }} ({{ item.repayment_time }})</text>
        </view>

        <view class="bill-row">
          <text class="bill-label">{{ $thu ? $thu('bill.installmentAmount') : '分期金额' }}</text>
          <text class="bill-value bill-value_amount">
            {{ currencySymbol }}{{ item.pay_amount || item.monthly_rent }}<!-- 手续费展示已隐藏 -->
          </text>
        </view>
        <view class="bill-row">
          <text class="bill-label">{{ $thu ? $thu('bill.status') : '状态' }}</text>
          <!-- 已支付 -->
          <text v-if="item.fq_status == 2" class="bill-status-paid bill-value_amount">{{ $thu ? $thu('bill.fq_status2') : '已还款' }}</text>
          <!-- 待支付（只读演示账号下隐藏支付按钮） -->
          <view v-else-if="item.fq_status == 1 && !isViewOnly" class="bill-pay-btn" @click="openPaymentMethodSelector(item)">
            <text>{{ $thu ? $thu('bill.internationalPay') : '去还款' }}</text>
          </view>
          <!-- 逾期（只读演示账号下隐藏支付按钮） -->
          <view v-else-if="item.fq_status == 3 && !isViewOnly" class="bill-pay-btn bill-pay-btn-overdue" @click="openPaymentMethodSelector(item)">
            <text>{{ $thu ? $thu('bill.internationalPay') : '去还款' }}</text>
          </view>
          <!-- 未到期 / 只读演示账号：仅显示状态文字 -->
          <text v-else class="bill-status-pending">{{ $thu ? $thu('bill.fq_status1') : '待还款' }}</text>
        </view>
      </view>
    </view>

    <!-- 支付方式弹窗 -->
    <view v-if="showPaymentMethodSelector" class="modal-overlay" @click="showPaymentMethodSelector = false">
      <view class="payment-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ $thu ? $thu('bill.selectPaymentMethod') : '选择支付方式' }}</text>
          <text class="modal-close" @click="showPaymentMethodSelector = false">✕</text>
        </view>
        <!-- 本次还款金额提示 -->
        <view class="pay-amount-hint">
          <text class="pay-amount-hint-text">{{ payHintText }}</text>
          <!-- 手续费 / 合计 / 预估提示已隐藏，本次还款金额已合并为含手续费总额
          <text v-if="payServiceFee > 0" class="pay-amount-fee">{{ payServiceFeeText }}</text>
          <text v-if="payServiceFee > 0" class="pay-amount-total">{{ payTotalText }}</text>
          <text v-if="isFeeEstimated" class="pay-amount-note">{{ feeEstimateNote }}</text>
          -->
        </view>
        <view class="payment-list">
          <view
            v-for="method in paymentMethods"
            :key="method.value"
            class="payment-item"
            @click="confirmPaymentMethod(method)"
          >
            <!-- 支付方式图标：优先用接口返回的图片，无图片时降级为纯色缩写圆圈 -->
            <view class="payment-icon" :style="method.logoUrl ? {} : { backgroundColor: method.color }">
              <image v-if="method.logoUrl" :src="method.logoUrl" class="payment-icon-img" mode="aspectFit" />
              <text v-else class="payment-icon-text">{{ method.abbr }}</text>
            </view>
            <text class="payment-name">{{ method.name }}</text>
            <text class="payment-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 还款方式选择弹窗（全额还款 / 部分还款） -->
    <view v-if="showRepayTypeSelector" class="modal-overlay" @click="showRepayTypeSelector = false">
      <view class="payment-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ $thu ? $thu('order.selectRepayType') : '选择还款方式' }}</text>
          <text class="modal-close" @click="showRepayTypeSelector = false">✕</text>
        </view>
        <view class="payment-list">
          <view class="repay-type-item" @click="selectRepayType('full')">
            <text class="repay-type-name">{{ $thu ? $thu('order.fullRepay') : '全额还款' }}</text>
            <text class="payment-arrow">›</text>
          </view>
          <view class="repay-type-item" @click="selectRepayType('partial')">
            <text class="repay-type-name">{{ $thu ? $thu('order.partialRepay') : '部分还款' }}</text>
            <text class="payment-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 部分还款金额输入弹窗 -->
    <view v-if="showPartialAmountModal" class="modal-overlay" @click="showPartialAmountModal = false">
      <view class="payment-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ $thu ? $thu('order.inputRepayAmount') : '请输入还款金额' }}</text>
          <text class="modal-close" @click="showPartialAmountModal = false">✕</text>
        </view>
        <view class="partial-body">
          <view class="partial-input-wrap">
            <text class="partial-currency">{{ currencySymbol }}</text>
            <input
              class="partial-input"
              type="digit"
              v-model="partialAmount"
              :placeholder="$thu ? $thu('order.repayAmountPlaceholder') : '请输入还款金额'"
              placeholder-class="partial-input-ph"
            />
          </view>
          <text class="partial-min-tip">{{ partialMinTipText }}</text>
          <!-- 部分还款手续费预览已隐藏
          <view v-if="Number(partialAmount) > 0 && payServiceFee > 0" class="partial-fee-preview">
            <text class="partial-fee-line">{{ payServiceFeeText }}</text>
            <text class="partial-fee-line partial-fee-total">{{ payTotalText }}</text>
            <text class="partial-fee-note">{{ feeEstimateNote }}</text>
          </view>
          -->
          <view class="partial-btns">
            <view class="partial-btn partial-btn-cancel" @click="showPartialAmountModal = false">{{ $thu ? $thu('order.cancel') : '取消' }}</view>
            <view class="partial-btn partial-btn-confirm" @click="confirmPartialAmount">{{ $thu ? $thu('order.confirm') : '确认' }}</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { registerLocaleChangeCallback, getLocale, t as $thuFn } from "@/i18n_th_user.js";
import utils from "@/common_th_user/api/request.js";

export default {
  data() {
    return {
      statusBarHeight: uni.getSystemInfoSync().statusBarHeight || 0,
      orderData: { returnData: { stages: [] } },
      showPaymentMethodSelector: false,
      currentPaymentBill: null,
      // 还款方式选择弹窗
      showRepayTypeSelector: false,
      // 部分还款金额输入弹窗
      showPartialAmountModal: false,
      partialAmount: '',
      // 本次还款方式：full=全额，partial=部分
      repayType: 'full',
      // 接口返回的手续费率（bill_service_fee_ratio，单位%），用于部分还款预估手续费
      billServiceFeeRatio: 0,
      // 接口返回的支付方式列表，动态渲染
      paymentMethods: [],
      // method_code → 本地兜底配置（后端暂无图片时使用，后端传 method_icon 后自动优先用接口图片）
      paymentMethodFallback: {
        PROMPT_PAY: { abbr: 'PP', color: '#1E4D92' },
        TRUE_MONEY:  { abbr: 'TM', color: '#FF6600' },
        SHOPEEPAY:   { abbr: 'SP', color: '#EE4D2D' },
      },
      mockOrderData: {
        returnData: {
          stages: [
            { id: 1, repayment_time: '2025-04-08', monthly_rent: '2310.0', fq_status: 2, bill_service_fee: 0 },
            { id: 2, repayment_time: '2025-04-08', monthly_rent: '2310.0', fq_status: 1, bill_service_fee: 0 },
            { id: 3, repayment_time: '2025-04-08', monthly_rent: '2310.0', fq_status: 0, bill_service_fee: 0 },
          ]
        }
      }
    };
  },
  onShow() {
    this.getOrderInfo();
    this.getIntlPaymentMethods();
  },
  created() {
    registerLocaleChangeCallback(() => { this.$forceUpdate(); });
  },
  computed: {
    // 只读演示账号（如 123456789）：登录后缓存的手机号命中时，隐藏所有支付按钮，仅供查看
    isViewOnly() {
      return uni.getStorageSync('login_phone') === '123456789';
    },
    currencySymbol() {
      const symbols = { th: '฿', kz: '₸', ru: '₽' };
      return symbols[getLocale()] || '฿';
    },
    // 当期应还总额（部分还款金额须小于此值）
    currentRepayAmount() {
      const s = this.currentPaymentBill || {};
      return Number(s.total_pay || s.pay_amount || s.monthly_rent || 0) || 0;
    },
    // 根账单月租（部分还款最低金额按此计算）
    monthlyRentAmount() {
      const s = this.currentPaymentBill || {};
      return Number(s.monthly_rent || s.pay_amount || 0) || 0;
    },
    // 当期账单手续费（后端返回的精确值，全额还款时直接用）
    currentServiceFee() {
      const s = this.currentPaymentBill || {};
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
      return $thuFn('order.minRepayTip', { min: this.currencySymbol + this.partialMinAmount });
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
      // 方案1：本次还款金额直接显示含手续费的合计金额，与收银台实际扣款一致
      return $thuFn('order.payAmountHint', { amount: this.currencySymbol + this.payTotalAmount });
    },
    payServiceFeeText() {
      return $thuFn('order.payServiceFee', { fee: this.currencySymbol + this.payServiceFee });
    },
    payTotalText() {
      return $thuFn('order.payTotalAmount', { total: this.currencySymbol + this.payTotalAmount });
    },
    feeEstimateNote() {
      return $thuFn('order.feeEstimateNote');
    }
  },
  methods: {
    goBack() {
      uni.navigateBack({ delta: 1 });
    },
    async getIntlPaymentMethods() {
      try {
        const res = await utils.request({
          url: 'order/intlPaymentMethodList',
          method: 'POST',
          data: {},
          loading: false,
        });
        console.log('[intlPaymentMethodList] 原始返回:', JSON.stringify(res));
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
        }
      } catch (err) {
        console.warn('[intlPaymentMethodList] 请求失败:', JSON.stringify(err));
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
              order_gross_rent: '20000',
              stages: [
                { id: 1, repayment_time: '2026-09-26', monthly_rent: '20000', fq_status: 1, bill_service_fee: 0, total_pay: '20000' },
                { id: 2, repayment_time: '2026-10-26', monthly_rent: '20000', fq_status: 0, bill_service_fee: 0, total_pay: '20000' },
                { id: 3, repayment_time: '2026-11-26', monthly_rent: '20000', fq_status: 0, bill_service_fee: 0, total_pay: '20000' },
              ]
            }
          };
          return;
        }

        const res = await utils.request({
          url: "order/order",
          method: "POST",
          data: {
            order_id: uni.getStorageSync("order_id"),
            zm_user_id: uni.getStorageSync("user_id"),
            sign: "clzj",
          },
        });
        if (res.code == 1001 && res.data && res.data.returnData) {
          const rd = res.data.returnData;
          // 读取接口手续费率（单位 %，如 5 代表 5%）
          if (rd.bill_service_fee_ratio && Number(rd.bill_service_fee_ratio) > 0) {
            this.billServiceFeeRatio = Number(rd.bill_service_fee_ratio);
          }
          // 优先使用 order_stages
          if ((!rd.stages || rd.stages.length === 0) && rd.order_stages && rd.order_stages.length > 0) {
            rd.stages = rd.order_stages;
          }
          // 整体赋值确保响应式
          this.orderData = res.data;
          console.log('[bill] stages[0]:', JSON.stringify(this.orderData.returnData.stages && this.orderData.returnData.stages[0]));
        } else {
          this.orderData = this.mockOrderData;
        }
      } catch (err) {
        this.orderData = this.mockOrderData;
      }
    },
    openPaymentMethodSelector(item) {
      // 哈萨克斯坦端暂不支持在线支付
      if (uni.getStorageSync('app_mode') === 'kz_user') {
        uni.showToast({ title: this.$thu ? this.$thu('bill.kzPayTip') || '功能正在开发中，请联系线下还款' : '功能正在开发中，请联系线下还款', icon: 'none', duration: 3000 });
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
        uni.showToast({ title: $thuFn('order.amountInvalid'), icon: 'none' });
        return;
      }
      if (amount < this.partialMinAmount) {
        uni.showToast({ title: this.partialMinTipText, icon: 'none', duration: 3000 });
        return;
      }
      // 部分还款金额须小于当期应还总额，否则应走全额还款
      if (this.currentRepayAmount > 0 && amount >= this.currentRepayAmount) {
        uni.showToast({
          title: $thuFn('order.maxRepayTip', { max: this.currencySymbol + this.currentRepayAmount }),
          icon: 'none',
          duration: 3000
        });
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
      uni.showLoading({ title: "正在跳转...", mask: true });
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
          header: { 'content-type': 'application/json', 'platform': uni.getStorageSync("platform") || '83' }
        });
        uni.hideLoading();
        if ((res.status == "1001" || res.code == 1001) && res.data && res.data.checkoutUrl) {
          const url = res.data.checkoutUrl;
          // #ifdef APP-PLUS
          plus.runtime.openURL(url);
          // #endif
          // #ifdef H5
          window.open(url, '_blank');
          // #endif
          // #ifndef APP-PLUS || H5
          uni.navigateTo({
            url: `/pages/intl_user/payment/index?checkoutUrl=${encodeURIComponent(url)}&order_id=${uni.getStorageSync("order_id")}&stages_id=${item.id}&payment_method=${paymentMethod}&total_amount=${res.data.total_amount || ''}`,
          });
          // #endif
        } else {
          uni.showToast({ title: res.message || res.msg || "支付请求失败", icon: "none", duration: 3000 });
        }
      } catch (err) {
        uni.hideLoading();
        uni.showToast({ title: "支付请求失败，请重试", icon: "none", duration: 3000 });
      }
    }
  }
};
</script>

<style>
page { background: #f2f4f7; }

.bill-page { min-height: 100vh; background: #f2f4f7; }

/* 导航栏 */
.navbar {
  position: fixed; top: 0; left: 0; right: 0;
  background: #fff; z-index: 999;
  border-bottom: 1rpx solid #eee;
}
.navbar-content {
  height: 44px; display: flex; align-items: center;
  justify-content: space-between; padding: 0 20rpx;
}
.navbar-back {
  width: 60rpx; height: 44px;
  display: flex; align-items: center;
}
.navbar-back-icon { font-size: 52rpx; color: #333; }
.navbar-title { font-size: 34rpx; font-weight: 600; color: #333; }
.navbar-placeholder { width: 60rpx; }

/* 账单列表 */
.bill-list { padding: 0 24rpx 24rpx; }

.bill-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.bill-card-paid {
  background: #F1F5FF;
  border: 2rpx solid #A2BBFF;
}

.bill-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10rpx 0;
}
.bill-label {
  font-size: 28rpx;
  color: #333;
}
.bill-value {
  font-size: 28rpx;
  color: #333;
}
.bill-value_amount{
	color: #222222 !important;
}
.bill-service-fee-inline {
  font-size: 22rpx;
  color: #999;
}
/* 状态 */
.bill-status-paid {
  font-size: 28rpx;
  color: #999;
}
.bill-status-pending {
  font-size: 28rpx;
  color: #4D7CFE;
}

/* 去还款按钮 */
.bill-pay-btn {
  background: #4D7CFE;
  color: #fff;
  font-size: 26rpx;
  padding: 12rpx 36rpx;
  border-radius: 40rpx;
}
.bill-pay-btn-overdue {
  background: #e74c3c;
}

/* 弹窗 */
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
.payment-list { padding: 16rpx; }
.payment-item {
  display: flex; align-items: center;
  padding: 24rpx; margin-bottom: 12rpx;
  background: #f8f9fa; border-radius: 16rpx;
}
.payment-item:last-child { margin-bottom: 0; }
.payment-icon {
  width: 80rpx; height: 80rpx; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  margin-right: 24rpx;
}
.payment-icon-text {
  font-size: 24rpx;
  font-weight: bold;
  color: #ffffff;
  letter-spacing: 1rpx;
}
.payment-icon-img {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
}
.payment-name { flex: 1; font-size: 30rpx; color: #333; font-weight: 500; }
.payment-arrow { font-size: 48rpx; color: #ccc; }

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

.empty-bill {
  display: flex; justify-content: center; align-items: center;
  padding: 120rpx 0;
}
.empty-bill-text { font-size: 30rpx; color: #999; }
</style>

