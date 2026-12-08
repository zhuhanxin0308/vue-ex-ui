// 品牌字体统一从本地资源加载，避免依赖运行时网络字体并保持赛博朋克基线。
// 组件库默认覆盖拉丁字符，中文等字符通过 font.scss 按需加载随包 WOFF2。
import '@fontsource/orbitron/latin-500.css';
import '@fontsource/orbitron/latin-600.css';
import '@fontsource/orbitron/latin-700.css';
import '@fontsource/orbitron/latin-900.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/share-tech-mono/latin-400.css';
import './styles/font.scss';
