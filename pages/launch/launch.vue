<template>
	<view class="launch">
		<!-- 状态栏占位 -->
		<view :style="{ height: statusBarHeight + 'px' }"></view>

		<!-- 顶部品牌区 -->
		<view class="launch-header">
			<image class="launch-logo" src="/static/logo.png" mode="aspectFit"></image>
			<text class="launch-title">租久久</text>
		</view>
	</view>
</template>

<script>
	const TARGET = '/pages/intl_user/logo/logo'

	export default {
		data() {
			return {
				statusBarHeight: 0
			}
		},
		onLoad() {
			try {
				const sys = uni.getSystemInfoSync()
				this.statusBarHeight = sys.statusBarHeight || 0
			} catch (e) {}
			// 先让首屏完成渲染，再跳转海外用户集合端登录页，避免 iOS 冷启动白屏。
			setTimeout(() => {
				this.redirect()
			}, 60)
		},
		methods: {
			redirect() {
				uni.reLaunch({
					url: TARGET,
					fail(err) {
						uni.showToast({ title: '启动失败，请重试', icon: 'none' })
					}
				})
			}
		}
	}
</script>

<style scoped>
	.launch {
		min-height: 100vh;
		background: linear-gradient(180deg, #FFF3EC 0%, #F5F6FA 60%);
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0 48rpx;
	}

	.launch-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 200rpx 0 80rpx;
	}

	.launch-logo {
		width: 140rpx;
		height: 140rpx;
		border-radius: 32rpx;
		margin-bottom: 28rpx;
	}

	.launch-title {
		font-size: 52rpx;
		font-weight: 700;
		color: #1A1A1A;
		letter-spacing: 4rpx;
	}
</style>
