import config, { getBaseUrlByLocale } from '@/common_th_user/config'
import i18n, { T, setLanguage } from '@/i18n_th_user.js'

export default {
	common: {
		baseUrl: config.baseUrl,
		data: {},
		header: {
			"Content-Type": "application/json",
			'platform': '1',
		},
		method: "GET",
		dataType: "json"
	},
	toast(title, status) {
		uni.showToast({ title, icon: status })
	},
	judgeToken() {
		if (!uni.getStorageSync('th_user_token')) {
			return true
		}
		return false
	},
	checkEmail: function(email) {
		return RegExp(
			/^([a-zA-Z0-9]+[_|\_|\.]?)*[a-zA-Z0-9]+@([a-zA-Z0-9]+[_|\_|\.]?)*[a-zA-Z0-9]+\.[a-zA-Z]{2,3}$/)
			.test(email);
	},
	request(options = {}) {
		uni.showLoading({ title: T('comText.loadText0') });

		let locale = i18n.getLocale();
		let ourl = options.url;
		options.url = getBaseUrlByLocale(locale) + ourl;
		if (options.otherUrl) {
			if (options.otherUrl == 1) options.url = ourl
		}

		options.data = options.data || this.common.data;
		options.method = options.method || this.common.method;
		options.dataType = options.dataType || this.common.dataType;
		options.timeout = 120000

		// 根据 app_mode 动态返回 platform，海外集合用户端切国家时按 app_mode 路由
		let platform = '1';
		try {
			// intl_user 测试服模式：域名走 cs9，platform 也强制用 1（cs9 只有泰国测试数据）
			// 需同时满足 INTL_USER_USE_TEST=true 且 storage 标记=1，才走测试服 platform
			const isIntlTestMode = config.INTL_USER_USE_TEST && uni.getStorageSync('intl_user_test_mode') === 1;
			if (isIntlTestMode) {
				platform = '1';
			} else {
				const appMode = uni.getStorageSync('app_mode');
				if (appMode === 'cn') platform = '1';
				else if (appMode === 'kz_user') platform = '11121';
				else if (appMode === 'new_ru_user') platform = '11122';
				else if (appMode === 'kh_user') platform = '11123';
				else if (appMode === 'th_user' || appMode === 'intl_user') platform = '1';
				else {
					// 兜底：按 locale 判断
					const platformMap = { kz: '11121', ru: '11122' };
					platform = platformMap[locale] || '1';
				}
			}
		} catch(e) {
			const platformMap = { kz: '11121', ru: '11122' };
			platform = platformMap[locale] || '1';
		}

		options.header = {
			...options.header || this.common.header,
			language: locale,
			platform: platform,
		}

		return new Promise((res, rej) => {
			uni.request({
				...options,
				success: (result) => {
					let data = result.data;
					if (data.status == 1003) {
						uni.showModal({
							title: T('comText.tips'),
							showCancel: false,
							content: T('app.loginExpired'),
							confirmText: T('app.relogin'),
							confirmColor: '#ee0a24',
							success: function(r) {
								if (r.confirm) {
									uni.removeStorageSync('mobile_access_token');
									uni.removeStorageSync('mobile_user_id');
									uni.reLaunch({ url: '/pages/intl_user/logo/logo' })
								}
							}
						});
						return rej(data)
					} else if (data.status == 1004) {
						uni.showModal({
							title: T('comText.tips'),
							showCancel: false,
							content: T('login.editPsd'),
							confirmText: T('login.goToEdit'),
							confirmColor: '#ee0a24',
						});
					} else if (data.code == 0) {
						uni.showToast({ title: data.msg, icon: "none" })
						return rej(data);
					}
					res(data);
				},
				complete: () => {
					setTimeout(function() { uni.hideLoading(); }, 500);
				}
			})
		})
	}
}