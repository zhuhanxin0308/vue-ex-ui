# ExUI 双主题色彩参考

ExUI 的全局主题只有以下两个值：`neon-blue` 与 `light`。组件应优先使用语义化变量，让同一套结构在两个主题下保持一致。

## 赛博暗色：`neon-blue`

| 语义             | 值        | 用途                   |
| ---------------- | --------- | ---------------------- |
| primary          | `#29abe2` | 主操作、焦点、信息状态 |
| secondary        | `#a86bff` | 次级操作、渐变层次     |
| accent           | `#ff3bd1` | 重点装饰、强调状态     |
| bg-primary       | `#0b0f14` | 页面背景               |
| bg-secondary     | `#0f1720` | 次级背景               |
| bg-tertiary      | `#1a2332` | 三级背景               |
| bg-surface       | `#0f1720` | 内容表面               |
| bg-elevated      | `#1a2332` | 浮层背景               |
| bg-hover         | `#212e40` | 悬停背景               |
| text-primary     | `#e6f0ff` | 正文和标题             |
| text-secondary   | `#8fa3b8` | 辅助说明               |
| text-tertiary    | `#7b8da3` | 次要提示               |
| border-primary   | `#243447` | 默认边框               |
| border-secondary | `#2d4058` | 强调边框               |
| border-subtle    | `#243447` | 容器边框、分割线       |
| border-control   | `#627e9f` | 交互控件边界           |

## 赛博亮色：`light`

| 语义             | 值        | 用途                   |
| ---------------- | --------- | ---------------------- |
| primary          | `#1668dc` | 主操作、焦点、信息状态 |
| secondary        | `#6645c9` | 次级操作、渐变层次     |
| accent           | `#c2298a` | 重点装饰、强调状态     |
| bg-primary       | `#ffffff` | 页面背景               |
| bg-secondary     | `#f5f7fa` | 次级背景               |
| bg-tertiary      | `#eff2f6` | 三级背景               |
| bg-surface       | `#ffffff` | 内容表面               |
| bg-elevated      | `#ffffff` | 浮层背景               |
| bg-hover         | `#f0f3f7` | 悬停背景               |
| text-primary     | `#1a2332` | 正文和标题             |
| text-secondary   | `#3f4f63` | 辅助说明               |
| text-tertiary    | `#5f6f84` | 次要提示               |
| border-primary   | `#d9e0e8` | 默认边框               |
| border-secondary | `#c4cdd8` | 强调边框               |
| border-subtle    | `#d9e0e8` | 容器边框、分割线       |
| border-control   | `#768699` | 交互控件边界           |

## 使用语义变量

```scss
.panel {
  background: var(--ex-color-bg-elevated);
  color: var(--ex-color-text-primary);
  border: 1px solid var(--ex-color-border-subtle);
}

.panel__hint {
  color: var(--ex-color-text-secondary);
}
```

输入、选择、复选和单选控件使用 `--ex-color-border-control`。该边界在上述三个背景层级上均达到 3:1。键盘焦点环使用 `--ex-color-border-focus`。

## 赛博纹理变量

```scss
.ex-app {
  background-image: var(--ex-gradient-bg);
}
```

暗色主题默认使用低透明度网格与扫描线；亮色主题保留更低强度的纹理。可通过以下变量在局部作用域微调：

```scss
.quiet-surface {
  --ex-cyber-grid-opacity: 0.015;
  --ex-cyber-scanline-opacity: 0;
}
```

## 交互态与状态色

主操作、选中、半选和焦点使用 primary，次要操作使用 secondary，危险操作与错误提示使用 danger / error。accent 用于局部装饰。表单校验通过文案、图标或 `aria-invalid` 补充颜色信息。

暗色主题悬停时提亮同色相，按下时稍微压暗。亮色主题悬停和按下时逐步加深。下表列出暗色主题 `--ex-color-*` 及其 `-hover`、`-active` 值。

| 用途      | 默认      | 悬停      | 按下      |
| --------- | --------- | --------- | --------- |
| primary   | `#29abe2` | `#3bbdf7` | `#009dd4` |
| secondary | `#a86bff` | `#b487ff` | `#a56afa` |
| success   | `#10b981` | `#2bcc91` | `#00a975` |
| warning   | `#f59e0b` | `#ffb454` | `#e39100` |
| danger    | `#f45b5b` | `#ff7672` | `#ef5556` |

实心按钮使用 `--ex-button-ink-on-bright`，暗色为深墨字，亮色为白字。次要按钮的半透明底使用专用前景 `--ex-color-secondary-on-soft`。状态底色与边框共享主题 RGB 通道，例如 `--ex-color-warning-alpha-20` 取自 `--ex-color-warning-rgb`。

## 图表系列

默认八色板在绘图背景上的最低对比度为暗色 5.34:1、亮色 3.68:1。两套色板均按正常视觉和红、绿、蓝三类色觉缺陷模拟检查全部 28 个色对。密集图表可用系列名称、点形或线型帮助读者辨认。

系列按顺序使用下列色值。第一个、第三个和第五个系列跟随主题的 primary、accent 和 secondary。传入 ECharts `option.color` 可指定业务色板。

| 主题      | 按系列顺序排列的颜色                                                                   |
| --------- | -------------------------------------------------------------------------------------- |
| neon-blue | `#29abe2`、`#2dd4a0`、`#ff3bd1`、`#facc15`、`#a86bff`、`#ff6b4a`、`#93e2ff`、`#d9f99d` |
| light     | `#1668dc`、`#0a7d5c`、`#c2298a`、`#b45309`、`#6645c9`、`#0891b2`、`#991b1b`、`#475569` |

## 对比度与动效

- 正文和交互文字在实际背景上的对比度目标为 4.5:1，半透明表面按合成后的颜色计算。
- `prefers-contrast: more` 增强边框和焦点，不切换到第三个主题。
- `prefers-reduced-motion: reduce` 关闭扫描线、脉冲、闪烁和非必要过渡。
- 亮色主题通过 `--ex-glow-color` 将外发光收敛为柔和中性阴影。焦点、选中和校验状态分别保留可见的轮廓、标记和提示。
