import type { Theme } from '../../types/theme';
import { deepMerge, isObject } from '../../utils';
import { getChartPalette, getChartTheme } from './utils';

/** 保留 ECharts 对同类多组件的数组契约，并独立合并每个组件的默认值。 */
export function mergeChartComponent(
  value: unknown,
  defaults: Record<string, unknown>,
  show: boolean
): Record<string, unknown> | Record<string, unknown>[] {
  const { feature: defaultFeature, ...defaultStyles } = defaults;
  const merge = (item: unknown) => {
    const overrides = isObject(item) ? item : {};
    const { feature, ...styles } = overrides;
    const result = deepMerge(defaultStyles, styles);
    // 工具功能由调用方选择，声明 feature 时沿用整组选项替换行为。
    if (Object.prototype.hasOwnProperty.call(overrides, 'feature')) result.feature = feature;
    else if (defaultFeature !== undefined) result.feature = defaultFeature;
    return { ...result, show };
  };
  return Array.isArray(value) ? value.map(merge) : merge(value);
}

/** 未能取得计算样式时，依次使用绘图区、图表根节点和 Provider 的显式配置。 */
function declaredChartColor(
  element: HTMLElement | undefined,
  token: string,
  overrides: Record<string, string>
) {
  return (
    element?.style.getPropertyValue(token).trim() ||
    element?.parentElement?.style.getPropertyValue(token).trim() ||
    overrides[token]
  );
}

/** Canvas 不会继承 CSS 变量，必须在所属文档中解析后再交给 ECharts。 */
export function resolveChartColor(
  element: HTMLElement | undefined,
  token: string,
  fallback: string,
  overrides: Record<string, string> = {}
): string {
  const view = element?.ownerDocument.defaultView;
  if (!element || !view) return fallback;
  const style = view.getComputedStyle(element);
  const computed = style.getPropertyValue(token).trim();
  // 主题已加载时，局部 initial 的计算值为空；此时不能重新引入上层 Provider 的颜色。
  if (!computed && element.isConnected && style.getPropertyValue('--ex-color-bg-primary')) {
    return fallback;
  }
  const candidate = computed || declaredChartColor(element, token, overrides);
  // 自定义属性的 initial 会触发 CSS var() 回退，不能当作 Canvas 颜色传入。
  if (!candidate || candidate.trim().toLowerCase() === 'initial') return fallback;
  const probe = element.ownerDocument.createElement('span');
  probe.style.color = candidate;
  if (!probe.style.color) return fallback;
  if (!candidate.includes('var(')) return candidate;
  probe.style.display = 'none';
  element.appendChild(probe);
  try {
    const resolved = view.getComputedStyle(probe).color;
    return resolved && !resolved.includes('var(') ? resolved : fallback;
  } finally {
    probe.remove();
  }
}

/** 以现有双主题为回退，让品牌主色、文字与表面 token 同时作用于 Canvas/SVG。 */
export function resolveChartTheme(
  theme: Theme,
  element: HTMLElement | undefined,
  overrides: Record<string, string>,
  palette = resolveChartPalette(theme, element, overrides)
): Record<string, unknown> {
  const fallback = getChartPalette(theme);
  const [, green, pink, amber, purple, ...remaining] = fallback.series;
  const read = (token: string, color: string) =>
    resolveChartColor(element, token, color, overrides);
  // 主题本身也声明了边框变量；只有实际定制的颜色才应取代默认网格线。
  const customBorder = (token: string, defaultColor: string) => {
    const color = read(token, defaultColor);
    return color !== defaultColor || declaredChartColor(element, token, overrides)
      ? color
      : undefined;
  };
  return getChartTheme(theme, {
    series: [
      palette.accent,
      green,
      read('--ex-color-accent', pink),
      amber,
      read('--ex-color-secondary', purple),
      ...remaining,
    ],
    text: palette.text,
    mutedText: palette.mutedText,
    surface: palette.surface,
    border:
      customBorder('--ex-color-border-subtle', fallback.border) ??
      customBorder('--ex-color-border-primary', fallback.border) ??
      customBorder('--ex-color-border-secondary', fallback.secondaryBorder) ??
      fallback.border,
    success: read('--ex-color-success', fallback.success),
    error: read('--ex-color-error', fallback.error),
  }) as Record<string, unknown>;
}

/** 附属控件与图表使用同一组 token，透明色交由已加载的 ECharts 解析。 */
export function resolveChartPalette(
  theme: Theme,
  element: HTMLElement | undefined,
  overrides: Record<string, string>,
  modifyAlpha?: (color: string, alpha: number) => string
) {
  const fallback = getChartPalette(theme);
  const read = (token: string, color: string) =>
    resolveChartColor(element, token, color, overrides);
  const accent = read('--ex-color-primary', fallback.accent);
  const glow =
    theme === 'neon-blue' && accent !== fallback.accent
      ? (modifyAlpha?.(accent, 0.3) ?? fallback.glow)
      : fallback.glow;
  return {
    accent,
    glow: read('--ex-glow-color', glow),
    text: read('--ex-color-text-primary', fallback.text),
    mutedText: read('--ex-color-text-secondary', fallback.mutedText),
    surface: read('--ex-color-bg-elevated', fallback.surface),
    border: read('--ex-color-border-secondary', fallback.secondaryBorder),
    accentFill: modifyAlpha?.(accent, 0.2) ?? accent,
    accentArea: modifyAlpha?.(accent, 0.3) ?? accent,
  };
}
