# 更新日志 (Changelog)

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [3.0.6] - 2026-12-15

### 新增与交互调整 (Added and Changed)

- **内置终端图标与 `ExInput` 默认前置提示收口（#284 / #285）**：新增 `terminal-line` 矢量终端图标；`ExInput` 的 `showPrompt` 默认调整为 `false`（普通输入框默认不显示前置提示符或图标），开启 `show-prompt` 且未自定义 `prompt` 时渲染 `terminal-line` 矢量图标。

### 修复 (Fixed)

- **侧边栏与菜单导航（#267–#270 / #271, #273–#275）**：限定 `ExSider` 断点定位仅 overlay 生效并补齐 `forced-colors` 与 Teleport 样式继承，向内嵌 `ExMenu` 同步折叠与去框上下文；`ExMenu` 支持折叠态子菜单右向 `ExDropdown` 浮层、无图标首字徽标与 Tooltip 提示、解除嵌套子菜单焦点环裁切、对齐 RTL 逻辑缩进、修复 roving `tabindex` / 嵌套 `ArrowLeft` / 搜索临时展开 / `group` 与 `divider` 递归渲染及弹出层悬停点击确认。
- **输入框逻辑、样式与可访问性（#276–#278, #282 / #279–#281, #283）**：修复 `formatter` 中途编辑光标倒退与 `maxlength` 计数口径冲突、`v-model.lazy` + `.trim`/`.number` 校验不一致、清空操作清理过期校验错误与 IME 组合态复位；修复文本域误显提示符错位与横向后缀挤压正文宽度、`readonly` 悬停高亮、聚焦态外层分离直角 `outline` 导致的双边框与高度跳动，改为单一贴合加粗的 `2px` 高亮斜切边框并完善 `forced-colors` 闭合边界；修复 `ExFormItem` 内显式 `aria-label` 被 `aria-labelledby` 覆盖、单独 `errorMessage`/`#error` 未自动进入错误态、`status="success"` 吞掉 `helpText` 及文档示例状态耦合问题。

---

## [3.0.5] - 2026-12-08

### 修复 (Fixed)

- **样式隔离与切角架构（#259 / #263）**：将 `.ex-app` 页面级裸元素样式降权至 `:where(.ex-app)` 并排除 `.ex-*` 组件，消除对 `ExTable`、`ExPageHeader`、`ExBreadcrumb`、`ExMenu` 与表单控件的特异度污染；解耦 `ExButton`、`ExCard`、`ExPanel`、`ExAlert`、`ExDialog`、`ExTag` 切角 `clip-path` 与外阴影/焦点环同元素裁切；修复 `ExTooltip`/`ExPopover` 倒置箭头边框与亮色白字白底、`ExNotification`/`ExTimelineItem` 透明渐变透底、`ExCode` 跨主题对比度、`ExTreeSelect`/`ExTree`/`ExCarousel`/`ExCollapse`/`ExFormItem`/`ExTimeline` 的 `<style scoped>` `:deep()` 失配、`ExTypography` 100Hz 频闪、`ExInput` 聚焦指示、`ExModal` Teleport 效果边界、`ExProgress` 低百分比与波浪文字对比度以及 `ExSkeleton` 高对比度隐身问题。
- **全局无障碍焦点环与双主题适配（#260 / #264）**：将 `@include focus-ring()` 与核心交互控件统一重构为原生 `outline` + `outline-offset`，确保浅色模式、`prefers-reduced-motion`、`forced-colors: active` 与 `ConfigProvider :neon-effect="false"` 下焦点环持续清晰可见；全部 `[data-theme='light']` 选择器补齐 `.ex-theme-light`；修复浅色暗遮罩与选中态 WCAG AA 对比度、数据/文件容器表层语义及 `ExWatermark` 动态主题切换竞态；拆分 `prefers-contrast: more` 与 `forced-colors: active`，为核心自定义绘制组件补齐强制高对比度支持。
- **圆角 Token、响应式触控与浮层层级对齐（#261 / #265）**：新增 `--ex-radius-rounded: 8px` 修复 `ExBackTop`/`ExSkeleton` 的 `shape="rounded"` 与 `ExProgress` 波浪露角并清零硬编码像素圆角；修补 `480px–767px` 断点真空带与 `--ex-divider-margin` 等变量契约；修复 `ExPanel`/`ExBreadcrumb`/`ExTable`/`ExTabs`/`ExPagination` 移动端特异度死代码以及表单与数据组件布局缺陷；统一 47 个模块的 `@media (hover: hover)` 隔离与粗指针 44px 触控热区；对齐 9 大浮层的 `z-index` Token 与 Teleported `font-family`。

### 性能、字体与维护性 (Performance and Maintenance)

- **字体、类型与清理（#262 / #266）**：补全 `Noto Sans SC 600` 与 `Orbitron 500/600` 字体打包并对齐 `ExChart`/`ExCarousel` 字体栈；同步 `ThemeVariables` 类型定义与设计指南；拉开暗色 `secondary-active`/`danger-active` 按压色差；将 `ExContent`/`ExSkeleton`/`ExLoadingBar`/`ExProgress` 持续动画升级为 GPU 合成属性并统一 `backdrop-filter` 降级混入；清理 `table.scss`/`ExTabPane.scss`/`ExAffix.scss` 死文件及废弃 Sass 语法与死代码。

---

## [3.0.2] - 2026-11-17

### 修复 (Fixed)

- 修复表单快照和异步校验的同步问题。Map 和 Set 支持按内容比较，忽略插入顺序并保留共享引用和循环关系。混合校验规则按内置、同步自定义、异步自定义的顺序执行。
- 修复数字输入按钮与方向键的步进。普通模式及 `strictStep` 都以当前值为基准加减步长。`ExInput` 的 `v-model.number` 在清空时按 Vue 约定返回空字符串。
- 修复异步树表默认展开、树形搜索与受控键盘交互。表格本地排序回到第一页，远程排序由业务端控制分页。重复的选项、行和标签页键保留首项，并在开发环境提示。
- 修复图表主题切换时图例、缩放和运行时配置丢失的问题。改善浮层焦点与定位、输入法按键、水印防篡改和文件上传可访问性。
- 修复图像、下载、预览和二维码的边界处理。文件上传的 `limit` 为负数时不限量，为零时禁止上传。二维码遇到无效颜色会发出 `error` 并暂停生成，修正配置后可恢复。

### 性能与组件行为 (Performance and Behavior)

- Select 达到 500 个选项时默认使用虚拟滚动，本地搜索防抖 100 毫秒。可通过 `virtual=false` 关闭虚拟滚动。
- ExCode 从 500 行起默认使用滚动区域，调用方设置的 `max-height` 优先。保留软换行、编辑及完整文本的选择和复制。
- ColorPicker 支持 Display P3 和 OKLCH 输入，转换到 sRGB 并沿用现有输出格式。

### 升级说明 (Upgrade Notes)

- `TableSorter` 和排序事件统一使用 `'asc' | 'desc' | null`。调用代码使用旧的 `'descend'` 类型值时，需改为 `'desc'`。
- 服务端主题和语言按渲染请求隔离。请在根 `ExConfigProvider` 设置初始值，组件异步逻辑可通过 `useTheme()` 获取绑定当前请求的切换方法。
- 表单 URL 规则只接受 HTTP(S)，数值范围规则接受有限数字和普通十进制字符串。时间输入必须符合配置格式的分段数。

---

## [3.0.1] - 2026-11-14

### 修复 (Fixed)

- 修复 RadioGroup 和 CheckboxGroup 的预估高度导致后续内容发生布局偏移的问题，覆盖首屏、换行、纵向和屏外布局。

### 验证与发布 (Verification and Release)

- 接入 GitHub Release 触发的 npm OIDC 可信发布，校验标签、包版本、锁文件、仓库来源及正式／预发布目标。
- 保留完整发布前检查，包括覆盖率、类型、构建、真实安装包消费、文档、三种浏览器验收及生产依赖审计。
- 将锁文件中的镜像下载地址替换为 npm 官方源，并统一使用 Node.js 24 执行 CI 和发布。
- 同步包及文档版本为 `3.0.1`。从 npm `1.0.0` 升级时，请同时阅读下方 `3.0.0` 的重大变更和双主题迁移说明。

---

## [3.0.0] - 2026-11-06

本次将 `master` 的累计开发成果合入 `main`，保留两条分支的提交历史。以下变更以此前 `v2.0` 标签指向的代码为基准。

### 重大变更 (Breaking Changes)

- **主题统一为两个值**：仅支持 `neon-blue`（赛博暗色）和 `light`（赛博亮色）。`neon-pink`、`dark`、`matrix`、`high-contrast` 不再是有效主题或兼容别名；请同步迁移主题配置、切换列表、CSS 选择器和持久化值。`setTheme()` 收到无效主题时会抛出错误。
- 移除 `ThemeConfig.isHighContrast` 和 `isHighContrastTheme`。高对比度表现改用 `prefers-contrast`、`forced-colors` 等 CSS 媒体查询处理。详见 [双主题迁移指南](docs/guide/theme-migration-guide.md)。

### 功能与交互 (Features)

- **Tree / TreeSelect 异步加载**：补齐子节点加载、缓存、取消、失败重试和重新加载，完善异步结果与受控选择状态、键盘操作及虚拟滚动的协作。
- **Select 查询与多选**：在已有远程搜索和多选基础上增加托管 `remoteLoader`，处理防抖、加载、重试、取消和过期结果，完善选中标签回显与受控状态。
- **Table 高级能力**：扩展树形数据、详情行、分页、行编辑、列宽调整、列顺序调整及合并单元格；完善虚拟布局和单元格缓存。`immutable` 缓存模式需显式启用，更新记录时应替换对象引用。
- 完善组件状态和生命周期处理，包括浮层焦点保持、选择与编辑事务、拖拽归属及文件上传交互。

### 主题与文档 (Themes and Docs)

- 改善双主题下的控件、文字和交互状态对比度，修复传送浮层的主题字体继承与局部覆盖。
- 完善可交互文档示例及其真实交互回归测试，补充异步选择、表格高级用法和主题迁移说明。

### 验证与发布 (Verification and Release)

- 扩展组件、文档和发布包回归覆盖；CI 检查格式、Lint、类型、单元测试覆盖率、Tree-shaking、构建、发布包及文档，并配置 Chromium、Firefox、WebKit 浏览器验收和生产依赖检查。具体通过情况以对应提交的 CI 结果为准。
- 将发布版本元数据对齐为 `3.0.0`，并同步文档版本说明。
- 修复 npm 10 打包时生命周期脚本提示混入 JSON 输出、导致发布包校验失败的问题。

---

## [1.0.1] - 2026-08-15

### 修复 (Fixed)

- 修复 Notification 回调重复触发、批量关闭遗漏回调，以及 VNode 内容、偏移量和层级未兑现的问题。
- 修复浮层焦点管理、滚动锁定、服务生命周期和 z-index 继承在嵌套场景下的失配。
- 加固图片、下载、预览、二维码、条码和水印资源处理的大小、URL、生命周期与错误边界。
- 补齐公共类型导出、Locale 深层键校验、可选依赖加载和组件按需产物的消费契约。

### 工程 (Engineering)

- 恢复源码与测试类型门禁，补充交互、数据和服务边界测试，覆盖率分支达到 80% 以上。
- 清理全仓 Prettier 格式差异，确保类型检查、Lint、构建、文档构建和发布包校验一致通过。

---

## [0.3.6]

- 见 git 历史。
