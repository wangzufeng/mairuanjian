# App Store 上架资料与审核备注

本文档提供「租久久」（海外电子设备分期租赁服务平台）提交 App Store 审核时可直接使用的文案与配置建议。

> 重要：本 App 为**联网**服务平台，**需登录**才能使用核心功能，包含**在线支付**，并提供**电话客服**支持。所有上架文案、隐私填写必须与该真实功能保持一致，切勿再按"纯本地记账工具"申报，否则会因功能与元数据不符（Guideline 2.3.1 / 2.1）被拒。

## 一、基础信息

- **App 名称**：租久久
- **副标题**：海外电子设备分期租赁
- **主要类目**：购物（Shopping）
- **次要类目**：商务（Business）
- **年龄分级**：4+
- **价格**：免费（应用内为租赁分期付款，非 App 内购买项目）
- **支持地区**：泰国、俄罗斯、哈萨克斯坦、柬埔寨

## 二、应用描述（App Description）

租久久是一款面向海外用户的电子设备分期租赁服务平台，让你以更轻松的方式租用心仪的电子设备，并按月分期付款。

【核心功能】
- 账号登录：支持手机号 + 短信验证码登录，或使用设备 ID + 激活码登录。
- 订单与账单：查看租赁订单详情、每期账单与还款进度。
- 在线支付：支持在线分期还款，支付状态实时反馈。
- 电话客服：提供官方客服电话与服务时间，遇到问题可致电咨询。
- 多语言多地区：支持泰语、俄语、哈萨克语、高棉语、英语、中文，覆盖多个国家与地区。

开始你的设备租赁之旅，灵活分期，省心使用。

## 三、关键词（Keywords，100 字符内，逗号分隔）

租赁,分期,设备租赁,手机租赁,电子设备,分期付款,租机,installment,rental,lease

## 四、宣传文本（Promotional Text）

电子设备分期租赁，灵活按月付款，订单账单一目了然，客服电话随时为你服务。

## 五、App 隐私（App Privacy）填写指引

本 App **会收集数据**。在 App Store Connect 的「App 隐私」部分应据实勾选以下数据类型（均与用户身份关联、仅用于 App 功能、不用于追踪）：

| 数据类型 | App Privacy 分类 | 用途 | 关联到用户 | 用于追踪 |
| --- | --- | --- | --- | --- |
| 手机号 | Contact Info → Phone Number | App 功能 / 账号登录与身份验证 | 是 | 否 |
| 设备 ID / 序列号 | Identifiers → Device ID | App 功能 / 设备登录与订单绑定 | 是 | 否 |
| 购买与交易记录 | Purchases → Purchase History | App 功能 / 租赁订单与分期账单 | 是 | 否 |

> 说明：本 App 不接入第三方广告/分析 SDK，不进行跨 App 或跨网站追踪（NSPrivacyTracking = false）。以上声明需与 `docs/PrivacyInfo.xcprivacy` 中的 `NSPrivacyCollectedDataTypes` 保持一致。

## 六、审核备注（App Review Notes）

> 以下英文文案可直接粘贴到 App Store Connect 的「App Review Information → Notes」。核心要点：**同一测试账号在俄罗斯、哈萨克斯坦、泰国三个地区端均可登录**，并提醒审核员不要点击"获取验证码"。

```
This app is an overseas electronic device installment leasing platform. Login is required to access all features.

[Test Account]
Please select Thailand (+66) and log in with the phone number and verification code below.

- Country: Thailand (+66)
- Phone Number: 13548980679
- Verification Code: 123456

IMPORTANT: Do NOT tap "Get Verification Code". The code 123456 is pre-configured and ready to use. Tapping the Send SMS button will invalidate it and cause login to fail.

Steps to log in:
1. Select the country code: Thailand (+66)
2. Enter phone number: 13548980679
3. Enter the verification code: 123456  (skip the Send SMS button)
4. Tap Login

[Features]
- Orders & Bills: View leasing orders, installment bills, and repayment progress.
- Online Payment: Pay installments via an in-app WebView (third-party payment page). This is payment for a real-world physical device leasing service, NOT an IAP digital purchase. Exempt under Guideline 3.1.5(a).
- Phone Support: An official customer service phone number and service hours are shown on the order and bill pages.
- Multi-language: Thai, Russian, Kazakh, Khmer, English, Chinese.

[How to find Online Payment]
After logging in, open an order to view its bill. On the order/bill page, tap the pending-payment / "Repay" button, choose a payment method, and you will be taken to the third-party checkout page. (Please test payment on the Thailand portal.)

[Why there is no in-app ordering]
This app does not include an order placement flow. All leasing contracts are signed offline at a physical store. Once the contract is completed offline, the order is created in the system by staff and bound to the customer's account. Users then log in to this app solely to view their existing orders, check installment bills, and make repayments. The app is a self-service billing and payment portal, not an e-commerce ordering platform.

[Privacy]
No third-party ad or analytics SDKs. NSPrivacyTracking = false. No cross-app or cross-website tracking. Collected data (phone number, device ID, transaction history) is linked to the user and used solely for app functionality.
```

> 上线前务必确认该测试账号（13548980679 / 123456）在泰国端后端已配置为可用的固定验证码，否则会因 Guideline 2.1（无法登录）被拒。该账号名下需已有订单与账单数据，审核员才能进入订单页看到"在线支付"入口。

## 七、需要准备的素材

- App 图标：1024×1024 PNG（无圆角、无透明通道）
- 截图（必需 6.7 英寸与 6.5 英寸各一组，建议 4-6 张）：
  - 登录页
  - 订单 / 账单详情
  - 在线支付页
- 隐私政策可访问链接（App Store Connect 要求一个公开 URL，内容须与实际数据收集一致）
- 用户协议可访问链接（推荐）

> 提示：项目内 `docs/privacy.html`、`docs/agreement.html` 可部署为公开网页作为隐私政策 / 用户协议链接，但**内容需更新为"联网租赁平台、会收集手机号/设备/交易信息"的真实表述**，不可沿用"不联网、不收集数据"的旧文案。

## 八、权限与网络说明

- **相册权限**（`NSPhotoLibraryAddUsageDescription`）：用于将支付二维码等图片保存到相册。用途文案需清晰，避免 5.1.1 拒因。
- **网络**：App 需联网访问业务接口（如 `xcx.tl.mdm.pw` 等）。
- **NSAllowsArbitraryLoads = true**：当前 `manifest.json` 开启了允许任意加载（含明文 HTTP）。苹果可能要求说明理由，**建议尽量改为全程 HTTPS 并收紧 ATS 例外域名**，降低被问询风险。

## 九、常见被拒原因与本项目的应对

| 常见拒因 | 说明 | 本项目应对 |
| --- | --- | --- |
| Guideline 2.1 信息不全 | 缺测试账号 / 无法登录 | 审核备注中提供可用测试账号或 Device ID + 激活码 |
| Guideline 2.3.1 隐藏功能 | 元数据与实际功能不符 | 文案已据实描述为联网租赁平台，含登录 / 在线支付 / 电话客服 |
| Guideline 3.1.1 / 3.1.5 支付 | 误用/漏用 IAP | 租赁分期为实体服务付款，非数字内容，走第三方支付 |
| Guideline 5.1.1 隐私 | 隐私政策缺失/索权无理由 | 提供真实隐私政策，权限用途清晰，据实声明数据收集 |
| Guideline 4.0 设计 | UI 不完整 | 统一设计语言，沉浸式导航，多语言适配 |

## 十、iOS 隐私清单（PrivacyInfo.xcprivacy）

苹果自 2024 年春季起要求 App 提交时附带「隐私清单」文件 `PrivacyInfo.xcprivacy`，声明追踪、追踪域名、收集的数据类型，以及对「必备原因 API」的使用原因。

本项目已在 `docs/PrivacyInfo.xcprivacy` 提供了一份**与真实功能一致**的清单，要点：

- **NSPrivacyTracking = false**：不进行跨 App/网站追踪，未接入第三方广告/追踪 SDK。
- **NSPrivacyTrackingDomains = 空数组**：无追踪域名。
- **NSPrivacyCollectedDataTypes**：声明收集手机号、设备 ID、购买/交易记录；均"关联到用户、不用于追踪、仅用于 App 功能"。
- **NSPrivacyAccessedAPITypes**：声明 `NSPrivacyAccessedAPICategoryUserDefaults`，原因码 `CA92.1`（仅为自身访问用户偏好/本地存储，用于保存登录态、语言、所选国家等）。

> 重要：`PrivacyInfo.xcprivacy` 中的数据类型必须与 App Store Connect「App 隐私」勾选项一致，二者不符会被拒。若后续接入任何第三方 SDK，需补充对应的数据类型与（如有）追踪声明。

### 在 HBuilderX 云打包 / Xcode 工程中如何放置

清单文件必须以文件名 **`PrivacyInfo.xcprivacy`** 加入 App 主 target 资源中（不能改名）：

- **Xcode 工程方式**：将 `PrivacyInfo.xcprivacy` 拖入工程，放在 App 主 target 下，在 “Target → Build Phases → Copy Bundle Resources” 中确认被包含，最终位于 App 包根目录。
- **HBuilderX 云打包方式**：云打包不直接暴露 Xcode 工程；如需自行补充该文件，改用本地打包（生成离线打包资源 / Xcode 工程）后，按上面的 Xcode 方式将文件加入主 target 资源，保持文件名为 `PrivacyInfo.xcprivacy`。
