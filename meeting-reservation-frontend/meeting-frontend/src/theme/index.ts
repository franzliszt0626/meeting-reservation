import type { ThemeConfig } from 'antd';

// 设计 token：靛蓝主色、克制圆角、偏大的控件高度，营造从容的高级感。
export const palette = {
  canvas: '#F4F5F7',
  surface: '#FFFFFF',
  ink: '#15161B',
  muted: '#71747E',
  line: '#E7E9ED',
  accent: '#2C5CE5',
  accentInk: '#1E40C0',
  ok: '#0F8A6B',
  pending: '#B5790F',
  no: '#C23A38',
};

const fontStack =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

export const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: palette.accent,
    colorInfo: palette.accent,
    colorSuccess: palette.ok,
    colorWarning: palette.pending,
    colorError: palette.no,
    colorTextBase: palette.ink,
    colorBgLayout: palette.canvas,
    colorBorder: palette.line,
    colorBorderSecondary: palette.line,
    borderRadius: 10,
    fontFamily: fontStack,
    fontSize: 14,
    controlHeight: 38,
    wireframe: false,
  },
  components: {
    Button: { controlHeight: 40, fontWeight: 500, primaryShadow: 'none', defaultShadow: 'none' },
    Input: { controlHeight: 40 },
    Select: { controlHeight: 40 },
    DatePicker: { controlHeight: 40 },
    Table: {
      headerBg: '#FBFBFC',
      headerColor: '#6B6E78',
      headerSplitColor: 'transparent',
      borderColor: palette.line,
      rowHoverBg: '#FAFAFB',
      cellPaddingBlock: 14,
    },
    Modal: { borderRadiusLG: 16, paddingContentHorizontalLG: 28 },
    Card: { borderRadiusLG: 16 },
    Tag: { borderRadiusSM: 6 },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: '#EEF1FE',
      itemSelectedColor: palette.accentInk,
      itemColor: '#5C5F69',
      itemHoverBg: '#F4F5F7',
      itemBorderRadius: 9,
      itemHeight: 42,
      iconSize: 17,
    },
  },
};
