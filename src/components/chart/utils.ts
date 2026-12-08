import type { ChartComponentOption, ChartGradient, ChartOption, ChartSeriesOption } from './types';
import type { Theme } from '../../types/theme';
import { t as translate } from '../../locale';

const DARK_CHART_PALETTE = [
  '#29abe2',
  '#2dd4a0',
  '#ff3bd1',
  '#facc15',
  '#a86bff',
  '#ff6b4a',
  '#93e2ff',
  '#d9f99d',
] as const;

const LIGHT_CHART_PALETTE = [
  '#1668dc',
  '#0a7d5c',
  '#c2298a',
  '#b45309',
  '#6645c9',
  '#0891b2',
  '#991b1b',
  '#475569',
] as const;

const CHART_FONT_FAMILY = "'JetBrains Mono', 'Noto Sans SC', monospace";
const CHART_TITLE_FONT_FAMILY = "'Orbitron', 'Audiowide', 'Noto Sans SC', sans-serif";

interface ChartThemePalette {
  series: string[];
  text: string;
  title: string;
  mutedText: string;
  surface: string;
  border: string;
  success: string;
  error: string;
}

export interface ChartPalette {
  text: string;
  mutedText: string;
  accent: string;
  surface: string;
  border: string;
  accentFill?: string;
  accentArea?: string;
}

/** 图表、附属控件和无 CSS 环境使用同一组主题回退色。 */
export const getChartPalette = (theme: Theme) => {
  if (theme === 'light') {
    return {
      series: LIGHT_CHART_PALETTE,
      accent: LIGHT_CHART_PALETTE[0],
      text: '#1a2332',
      mutedText: '#3f4f63',
      surface: '#ffffff',
      border: '#d9e0e8',
      secondaryBorder: '#c4cdd8',
      success: '#18794e',
      error: '#cb2a2a',
      glow: 'rgba(16, 24, 40, 0.1)',
    };
  }

  return {
    series: DARK_CHART_PALETTE,
    accent: DARK_CHART_PALETTE[0],
    text: '#e6f0ff',
    mutedText: '#8fa3b8',
    surface: '#1a2332',
    border: '#243447',
    secondaryBorder: '#2d4058',
    success: '#10b981',
    error: '#f45b5b',
    glow: 'rgba(41, 171, 226, 0.3)',
  };
};

/**
 * 获取与全局双主题契约一致的图表主题配置。
 */
export function getChartTheme(theme: Theme, overrides: Partial<ChartThemePalette> = {}): object {
  const fallback = getChartPalette(theme);
  const palette = { ...fallback, ...overrides };
  // ECharts 的坐标轴不会继承全局 textStyle，必须显式提供各坐标类型的语义色。
  const axisTheme = () => ({
    axisLine: { lineStyle: { color: palette.border } },
    axisTick: { lineStyle: { color: palette.border } },
    axisLabel: { color: palette.mutedText },
    nameTextStyle: { color: palette.mutedText },
    splitLine: { lineStyle: { color: palette.border } },
  });

  return {
    color: [...(overrides.series ?? fallback.series)],
    backgroundColor: 'transparent',
    categoryAxis: axisTheme(),
    valueAxis: axisTheme(),
    logAxis: axisTheme(),
    timeAxis: axisTheme(),
    legend: { textStyle: { color: palette.text } },
    textStyle: {
      color: palette.text,
      fontFamily: CHART_FONT_FAMILY,
    },
    title: {
      textStyle: {
        color: palette.title ?? palette.text,
        fontFamily: CHART_TITLE_FONT_FAMILY,
      },
      subtextStyle: {
        color: palette.mutedText,
      },
    },
    line: {
      itemStyle: {
        borderWidth: 2,
      },
      lineStyle: {
        width: 3,
      },
      symbolSize: 8,
      symbol: 'circle',
      smooth: true,
    },
    bar: {
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
      },
    },
    pie: {
      itemStyle: {
        borderRadius: 4,
        borderColor: palette.surface,
        borderWidth: 2,
      },
    },
    radar: {
      itemStyle: {
        borderWidth: 2,
      },
      lineStyle: {
        width: 2,
      },
      symbolSize: 6,
      symbol: 'circle',
      smooth: false,
    },
    candlestick: {
      itemStyle: {
        color: palette.success,
        color0: palette.error,
        borderColor: palette.success,
        borderColor0: palette.error,
      },
    },
  };
}

/** 初始化和主题切换共用同一份生成的系列光晕样式。 */
export function getNeonGlowStyles(
  type: unknown,
  shadowColor: string
): Partial<Pick<ChartSeriesOption, 'lineStyle' | 'itemStyle'>> {
  const glow = { shadowBlur: type === 'pie' ? 15 : 10, shadowColor };
  if (type === 'line' || type === 'radar') return { itemStyle: glow, lineStyle: glow };
  if (type === 'bar' || type === 'pie' || type === 'scatter') return { itemStyle: glow };
  return {};
}

/** 将赛博发光效果应用到图表系列，不修改调用方传入的原始配置。 */
export function applyNeonGlow(
  option: ChartOption,
  theme: Theme,
  shadowColor = getChartPalette(theme).glow
): ChartOption {
  if (!option.series) return { ...option };

  const enhanceSeries = (series: ChartSeriesOption): ChartSeriesOption => {
    const { lineStyle, itemStyle } = getNeonGlowStyles(series.type, shadowColor);
    const enhanced = { ...series };
    if (lineStyle) enhanced.lineStyle = { ...series.lineStyle, ...lineStyle };
    if (itemStyle) enhanced.itemStyle = { ...series.itemStyle, ...itemStyle };
    return enhanced;
  };

  return {
    ...option,
    series: Array.isArray(option.series)
      ? option.series.map(enhanceSeries)
      : enhanceSeries(option.series),
  };
}

/**
 * 生成渐变色配置。
 */
export function createGradientColor(
  color1: string,
  color2: string,
  direction: 'horizontal' | 'vertical' = 'vertical'
): ChartGradient {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: direction === 'horizontal' ? 1 : 0,
    y2: direction === 'vertical' ? 1 : 0,
    colorStops: [
      { offset: 0, color: color1 },
      { offset: 1, color: color2 },
    ],
  };
}

const COMPACT_BASE = 1000;
const COMPACT_UNITS = ['', 'K', 'M', 'B'] as const;

/** 紧凑格式化数值，四舍五入达到下一量级时进位，缺失及非有限值返回空文本。 */
export function formatNumber(value: number | null | undefined, decimals = 2): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '';
  const safeDecimals = Number.isFinite(decimals)
    ? Math.min(100, Math.max(0, Math.trunc(decimals)))
    : 2;
  let unit = 0;
  let formatted = value.toFixed(safeDecimals);
  while (unit < COMPACT_UNITS.length - 1 && Math.abs(Number(formatted)) >= COMPACT_BASE) {
    unit += 1;
    formatted = (value / COMPACT_BASE ** unit).toFixed(safeDecimals);
  }
  return `${formatted}${COMPACT_UNITS[unit]!}`;
}

/**
 * 生成默认工具栏配置。
 */
export function createDefaultToolbox(
  theme: Theme = 'neon-blue',
  t: (key: string) => string = translate,
  overrides: Partial<ChartPalette> = {}
): ChartComponentOption {
  const palette = { ...getChartPalette(theme), ...overrides };

  return {
    feature: {
      saveAsImage: {
        title: t('chart.saveAsImage'),
        pixelRatio: 2,
      },
      dataView: {
        title: t('chart.dataView'),
        readOnly: false,
      },
      restore: {
        title: t('chart.restore'),
      },
      dataZoom: {
        title: {
          zoom: t('chart.dataZoom'),
          back: t('chart.dataZoomRestore'),
        },
      },
      magicType: {
        title: {
          line: t('chart.line'),
          bar: t('chart.bar'),
          stack: t('chart.stack'),
          tiled: t('chart.tiled'),
        },
        type: ['line', 'bar', 'stack'],
      },
    },
    iconStyle: {
      borderColor: palette.text,
    },
    emphasis: {
      iconStyle: {
        borderColor: palette.accent,
      },
    },
  };
}

/**
 * 生成默认数据缩放配置。
 */
export function createDefaultDataZoom(
  theme: Theme = 'neon-blue',
  overrides: Partial<ChartPalette> = {}
): ChartComponentOption[] {
  const palette = { ...getChartPalette(theme), ...overrides };

  return [
    {
      type: 'slider',
      show: true,
      xAxisIndex: [0],
      start: 0,
      end: 100,
      textStyle: {
        color: palette.text,
      },
      borderColor: palette.border,
      fillerColor: palette.accentFill ?? `${palette.accent}33`,
      handleStyle: {
        color: palette.accent,
        borderColor: palette.accent,
      },
      moveHandleStyle: {
        color: palette.accent,
      },
      selectedDataBackground: {
        lineStyle: {
          color: palette.accent,
        },
        areaStyle: {
          color: palette.accentArea ?? `${palette.accent}4d`,
        },
      },
    },
    {
      type: 'inside',
      xAxisIndex: [0],
      start: 0,
      end: 100,
    },
  ];
}

/**
 * 生成默认图例配置。
 */
export function createDefaultLegend(
  theme: Theme = 'neon-blue',
  overrides: Partial<ChartPalette> = {}
): ChartComponentOption {
  const palette = { ...getChartPalette(theme), ...overrides };

  return {
    textStyle: {
      color: palette.text,
      fontFamily: CHART_FONT_FAMILY,
    },
    pageTextStyle: {
      color: palette.mutedText,
    },
    pageIconColor: palette.accent,
    pageIconInactiveColor: palette.border,
  };
}

/**
 * 生成默认提示框配置。
 */
export function createDefaultTooltip(
  theme: Theme = 'neon-blue',
  overrides: Partial<ChartPalette> = {}
): ChartComponentOption {
  const palette = { ...getChartPalette(theme), ...overrides };

  return {
    trigger: 'axis',
    backgroundColor: palette.surface,
    borderColor: palette.accent,
    borderWidth: 1,
    textStyle: {
      color: palette.text,
      fontFamily: CHART_FONT_FAMILY,
    },
    appendToBody: true,
    confine: false,
    axisPointer: {
      type: 'cross',
      lineStyle: {
        color: palette.accent,
        type: 'dashed',
      },
      crossStyle: {
        color: palette.accent,
      },
      label: {
        backgroundColor: palette.surface,
        borderColor: palette.accent,
        borderWidth: 1,
        color: palette.text,
      },
    },
  };
}

/**
 * 生成默认网格配置。
 */
export function createDefaultGrid(): ChartComponentOption {
  return {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '10%',
    containLabel: true,
  };
}
