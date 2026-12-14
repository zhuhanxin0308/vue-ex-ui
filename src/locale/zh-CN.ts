import type { BuiltInLocale } from './en-US';

const zhCN = {
  // 评分控件
  rate: { label: '评分' },
  steps: { navigation: '步骤导航' },
  // 通用
  common: {
    confirm: '确认',
    cancel: '取消',
    ok: '确定',
    close: '关闭',
    loading: '加载中...',
    noData: '暂无数据',
    more: '更多',
    collapse: '收起',
    expand: '展开',
    clear: '清空',
    today: '今天',
    prevYear: '上一年',
    nextYear: '下一年',
    prevMonth: '上个月',
    nextMonth: '下个月',
    validationError: '验证失败',
  },

  // 表单校验
  validators: {
    required: '此字段为必填项',
    type: '字段类型不正确',
    email: '请输入有效的邮箱地址',
    phone: '请输入有效的手机号',
    url: '请输入有效的网址',
    number: '请输入有效的数字',
    integer: '请输入整数',
    float: '请输入带小数部分的数值',
    min: '最少需要 {min} 个字符',
    max: '最多允许 {max} 个字符',
    minValue: '值不能小于 {min}',
    maxValue: '值不能大于 {max}',
    len: '长度必须为 {len} 个字符或项目',
    pattern: '格式不正确',
    enum: '值不在允许的范围内',
  },

  // 按钮
  button: {
    loading: '加载中...',
    submit: '提交',
    reset: '重置',
    search: '搜索',
    edit: '编辑',
    delete: '删除',
    save: '保存',
    add: '添加',
  },

  // 输入框
  input: {
    clear: '清空',
    showPassword: '显示密码',
    hidePassword: '隐藏密码',
    validationSuccess: '验证通过',
    validationFailed: '验证失败',
  },

  // 空状态
  empty: {
    description: '暂无数据',
    imageAlt: '空状态',
    noData: '暂无数据',
    noResult: '无搜索结果',
    error: '出错了',
    networkError: '网络异常，请稍后重试',
  },

  // 热力图
  heatmap: {
    empty: '暂无数据',
    less: '少',
    more: '多',
    ariaLabel: '数据热力图',
    legend: '由少到多的颜色等级',
    invalidRange: '日期范围必须有效且不能超过 366 天',
  },

  // 列表
  list: {
    loading: '加载中...',
    loadMore: '加载更多',
    noMore: '没有更多数据',
    empty: '暂无数据',
  },

  // 加载
  loading: {
    loading: '加载中...',
  },

  // 虚拟列表
  virtualList: {
    loading: '加载中...',
    empty: '暂无数据',
  },

  // 进度条
  progress: {
    success: '成功',
    exception: '异常',
    active: '进行中',
    normal: '正常',
  },

  // 二维码
  qrcode: {
    ariaLabel: '二维码：{value}',
    loading: '生成中...',
    error: '二维码生成失败',
    download: '下载二维码',
  },

  // 条码
  barcode: {
    label: '条形码',
    generating: '生成中...',
    error: '条码生成失败',
    download: '下载条码',
    invalidValue: '无效的条码值',
    invalidFormat: '不支持的条码格式',
    valueTooLong: '条码内容不能超过 {max} 个字符',
    loadFailed: '无法加载条码渲染器',
    pixelLimit: '条码图像超过浏览器像素安全上限',
  },

  // 滑块
  slider: {
    button: '滑块按钮',
    input: '滑块输入',
    startValue: '起始值',
    endValue: '结束值',
    startInput: '起始值输入框',
    endInput: '结束值输入框',
  },

  // 警告提示
  alert: {
    close: '关闭',
  },

  // 锚点导航
  anchor: {
    label: '锚点导航',
  },

  // 返回顶部
  backTop: {
    label: '返回顶部',
  },

  // 表格
  table: {
    editError: '保存失败，请重试',
    editConflict: '记录已在编辑期间更新，请取消后重新编辑',
    editCell: '编辑{column}',
    actions: '操作',
    resizeColumn: '调整{column}列宽',
    moveColumnBefore: '将{column}移到前一列之前',
    moveColumnAfter: '将{column}移到后一列之后',
    reorderColumn: '调整{column}列顺序',
    loading: '加载中...',
    empty: '暂无数据',
    selectAll: '全选',
    selectRow: '选择行',
    selectRowAria: '选择第 {index} 行',
    expand: '展开',
    collapse: '收起',
    filter: '筛选',
    sort: '排序',
    copy: '复制',
    copied: '已复制',
    edit: '编辑',
    save: '保存',
    cancel: '取消',
    total: '共 {total} 条数据',
    page: '页',
    pageSize: '每页条数',
    prev: '上一页',
    next: '下一页',
    jumpTo: '跳至',
    go: '确定',
  },

  // 分页
  pagination: {
    pagination: '分页',
    total: '共 {total} 条数据',
    page: '页',
    pageSize: '每页条数',
    prev: '上一页',
    next: '下一页',
    prev5: '向前 5 页',
    next5: '向后 5 页',
    pageNumber: '第 {page} 页',
    jumpTo: '跳至',
    go: '确定',
    first: '首页',
    last: '尾页',
  },

  // 面板
  panel: {
    loading: '加载中...',
    noData: '暂无数据',
  },

  // 头像
  avatar: {
    alt: '头像',
    loadError: '图片加载失败',
    loading: '加载中...',
    clickToReload: '点击重新加载',
    userAvatar: '用户头像',
    groupMore: '更多 {count} 个',
    imageAvatar: '图片头像',
    iconAvatar: '图标头像',
    textAvatar: '文字头像',
    retryLoad: '重试加载',
    avatarGroup: '头像组',
    moreAvatars: '更多头像',
  },

  // 徽章
  badge: {
    more: '{count}+',
    dot: '通知提示',
    status: '状态提示',
  },

  // 卡片
  card: {
    loading: '加载中...',
    noData: '暂无数据',
    more: '更多',
    actions: '操作',
    expand: '展开',
    collapse: '收起',
  },

  // 图片
  image: {
    loading: '加载中...',
    error: '加载失败',
    preview: '预览',
    openPreview: '预览{alt}',
    previewDialog: '图片预览：{alt}',
    previewLoading: '预览图加载中...',
    previewError: '预览图加载失败',
    closePreview: '关闭预览',
    retry: '重试',
    alt: '图片',
  },

  // 链接
  link: {
    external: '外部链接',
  },

  // 排版
  typography: {
    copy: '复制',
    copied: '已复制',
    edit: '编辑',
    expand: '展开',
    collapse: '收起',
  },

  // 水印
  watermark: {
    text: '示例水印',
  },

  // 图标
  icon: {
    loading: '加载中...',
  },

  // 分割线
  divider: {
    text: '分割线',
    separator: '分割线',
    horizontal: '水平分割线',
    vertical: '垂直分割线',
  },

  // 间距
  space: {
    // 无需特定翻译
  },

  // 省略
  ellipsis: {
    expand: '展开',
    collapse: '收起',
  },

  // 对话框
  dialog: {
    label: '对话框',
    close: '关闭',
    confirm: '确认',
    cancel: '取消',
    ok: '确定',
  },

  // 抽屉
  drawer: {
    close: '关闭',
    ok: '确定',
    cancel: '取消',
  },

  // 时间选择器
  timePicker: {
    selectTime: '选择时间',
    selectRange: '选择时间范围',
    rangeSeparator: '至',
    invalidRangeOrder: '结束时间不能早于开始时间。',
    hour: '时',
    minute: '分',
    second: '秒',
    now: '此刻',
    confirm: '确定',
    clear: '清空',
    startTime: '开始时间',
    endTime: '结束时间',
  },

  // 颜色选择器
  colorPicker: {
    confirm: '确定',
    clear: '清空',
    hex: 'HEX',
    trigger: '选择颜色',
    panel: '颜色选择面板',
    saturationValue: '饱和度与明度',
    hue: '色相',
    alpha: '透明度',
    selectColor: '选择颜色',
  },

  // 树选择
  treeSelect: {
    placeholder: '请选择',
    noData: '暂无数据',
    loading: '加载中...',
    clear: '清空',
    removeTag: '移除选择',
    searchPlaceholder: '搜索...',
  },

  // 日期选择器
  datePicker: {
    placeholder: '请选择日期',
    disabledTime: '该时间不可选择，请调整时、分或秒。',
    panel: '日期选择面板',
    startDate: '开始日期',
    endDate: '结束日期',
    rangeSeparator: '至',
    weekdaysShort: '日,一,二,三,四,五,六',
    monthsShort: '1月,2月,3月,4月,5月,6月,7月,8月,9月,10月,11月,12月',
  },

  // 日历
  calendar: {
    checkedIn: '已签到',
    prevYear: '上一年',
    nextYear: '下一年',
    prevMonth: '上个月',
    nextMonth: '下个月',
    prevWeek: '上一周',
    nextWeek: '下一周',
    prevDay: '上一天',
    nextDay: '下一天',
    yearFormat: '{year}年',
    monthFormat: '{month}月',
    dayFormat: '{day}日',
    weekFormat: '第{week}周',
    weekdaysShort: '日,一,二,三,四,五,六',
    noEvents: '暂无事件',
    modeDay: '日',
    modeWeek: '周',
    modeMonth: '月',
    modeYear: '年',
  },

  // 页头
  pageHeader: {
    back: '返回',
    breadcrumb: '面包屑导航',
  },

  // 时间轴
  timeline: {
    horizontal: '水平时间轴',
    vertical: '垂直时间轴',
  },

  // 复选框
  checkbox: {
    checked: '已选中',
    unchecked: '未选中',
    indeterminate: '部分选中',
    selectAll: '全选',
    unselectAll: '取消全选',
    validationError: '验证失败',
    minError: '至少选择 {min} 项',
    maxError: '最多选择 {max} 项',
  },

  // 折叠面板
  collapse: {
    expand: '展开',
    collapse: '收起',
    expandAll: '全部展开',
    collapseAll: '全部收起',
  },

  // 选择器
  selector: {
    loadError: '加载失败，请重试',
    retry: '重试',
    placeholder: '请选择',
    searchPlaceholder: '搜索...',
    noData: '暂无数据',
    loading: '加载中...',
    clear: '清空',
    createItem: '创建"{label}"',
    selectedCount: '已选 {count} 项',
    removeTagAria: '移除 {label}',
    comboboxLabel: '选择一个选项',
  },

  // 树节点异步加载
  tree: {
    loading: '正在加载子节点',
    loadError: '子节点加载失败',
    retryLoad: '重试加载',
  },

  // 骨架屏
  skeleton: {
    loading: '加载中',
    loadingContent: '内容加载中，请稍候...',
    avatar: '头像占位符',
    title: '标题占位符',
    paragraph: '段落占位符',
    image: '图片占位符',
    button: '按钮占位符',
    card: '卡片占位符',
    list: '列表占位符',
    table: '表格占位符',
    article: '文章占位符',
    userCard: '用户卡片占位符',
    imageCard: '图片卡片占位符',
    listItem: '列表项占位符',
    tableRow: '表格行占位符',
    template: '模板占位符',
    custom: '自定义占位符',
    animationPulse: '脉冲动画',
    animationWave: '波浪动画',
    animationNone: '无动画',
    sizeSmall: '小尺寸',
    sizeDefault: '默认尺寸',
    sizeLarge: '大尺寸',
    shapeCircle: '圆形',
    shapeSquare: '方形',
    active: '激活状态',
    inactive: '非激活状态',
  },

  // 布局
  layout: {
    sider: {
      label: '侧边栏',
      expand: '展开侧边栏',
      collapse: '收起侧边栏',
    },
  },

  // 标签页
  tabs: {
    selectTab: '选择标签页',
    add: '添加',
    close: '关闭',
    more: '更多',
  },

  // 菜单
  menu: {
    expand: '展开',
    collapse: '收起',
    menu: '菜单',
    submenu: '子菜单',
    menuItem: '菜单项',
    search: '搜索菜单',
    empty: '暂无匹配菜单项',
  },

  // 通知
  notification: {
    close: '关闭',
    info: '信息',
    success: '成功',
    warning: '警告',
    error: '错误',
    primary: '通知',
  },

  // 消息
  message: {
    close: '关闭',
    info: '信息',
    success: '成功',
    warning: '警告',
    error: '错误',
    primary: '消息',
    loading: '加载中',
  },

  // 代码
  code: {
    copy: '复制',
    copied: '已复制',
    copyFailed: '复制失败',
    edit: '编辑',
    readonly: '只读',
    codeBlock: '代码块',
    editor: '代码编辑器',
    tabExitInstructions: '按 Escape 后，再按 Tab 或 Shift+Tab 离开代码编辑器。',
    tabExitReady: '现在可按 Tab 或 Shift+Tab 离开代码编辑器。',
  },

  // 走马灯
  carousel: {
    carousel: '走马灯',
    slide: '幻灯片',
    previous: '上一张',
    next: '下一张',
    goToSlide: '跳转到幻灯片',
  },

  // 级联选择器
  cascader: {
    placeholder: '请选择',
    noData: '暂无数据',
    noSearchResults: '未找到匹配项',
    loading: '加载中...',
    panel: '级联选项',
    searchResults: '搜索结果',
    currentPath: '当前路径',
    allOptions: '全部选项',
    level: '第 {level} 级',
  },

  // 文件管理
  fileUpload: {
    selectFile: '选择文件',
    uploadGroup: '文件上传',
    dragHint: '点击或拖拽文件到此区域上传',
    dragDescription: '支持单个或批量上传',
    acceptTip: '支持格式：{accept}',
    maxFileSizeTip: '每个文件不超过 {size}',
    previewFile: '预览 {name}',
    removeFile: '移除 {name}',
    uploadProgress: '{name} 的上传进度',
    statusReady: '等待上传',
    statusQueued: '排队中',
    statusPaused: '已暂停',
    statusCancelling: '取消中',
    startUpload: '上传 {name}',
    pauseUpload: '暂停上传 {name}',
    resumeUpload: '继续上传 {name}',
    retryUpload: '重试上传 {name}',
    cancelUpload: '取消上传 {name}',
    statusUploading: '上传中',
    statusSuccess: '上传完成',
    statusError: '上传失败',
  },

  fileDownload: {
    download: '下载',
    downloading: '下载中...',
    downloadRequested: '已请求下载',
    downloadReady: '文件已就绪',
    downloadError: '下载失败',
    progressLabel: '下载进度',
  },

  filePreview: {
    preview: '预览',
    downloadFile: '下载文件',
    loading: '加载中...',
    loadFailed: '无法加载此文件',
    textTooLarge: '文本文件过大，无法预览',
    empty: '没有可预览的文件',
    invalidSource: '此文件地址无法预览',
    closePreview: '关闭预览',
    previousFile: '上一个文件',
    nextFile: '下一个文件',
    zoomIn: '放大',
    zoomOut: '缩小',
    resetZoom: '重置缩放',
    rotateCounterclockwise: '逆时针旋转',
    rotateClockwise: '顺时针旋转',
    pdfDocument: 'PDF 文档',
    unsupported: '不支持预览此文件类型',
  },

  imageCrop: {
    editor: '图片裁剪编辑器',
    toolbar: '裁剪操作',
    cancel: '取消',
    confirmCrop: '确认裁剪',
    reset: '重置',
    zoomIn: '放大',
    zoomOut: '缩小',
    rotateLeft: '逆时针旋转',
    rotateRight: '顺时针旋转',
    sourceLoading: '正在加载图片',
    cropArea: '裁剪区域',
    resizeNorth: '向上调整裁剪区域',
    resizeSouth: '向下调整裁剪区域',
    resizeEast: '向右调整裁剪区域',
    resizeWest: '向左调整裁剪区域',
    resizeNorthwest: '调整裁剪区域左上角',
    resizeNortheast: '调整裁剪区域右上角',
    resizeSouthwest: '调整裁剪区域左下角',
    resizeSoutheast: '调整裁剪区域右下角',
  },

  imageCompress: {
    compressing: '压缩中...',
    compressError: '压缩失败',
    loadError: '图片加载失败',
    download: '下载',
    reset: '重置',
    original: '原图',
    compressed: '压缩后',
    preview: '图片压缩对比',
    sourceLoading: '正在加载原图',
    noPreview: '暂无图片预览',
    mode: '压缩模式',
    targetSize: '目标大小 (KB)',
    maxWidth: '最大宽度 (px)',
    maxHeight: '最大高度 (px)',
    outputFormat: '输出格式',
    startCompress: '开始压缩',
    qualityFirst: '质量优先',
    sizeFirst: '大小优先',
    dimensionFirst: '尺寸优先',
    compressQuality: '压缩质量',
  },

  fileList: {
    sortBy: '排序字段',
    empty: '暂无文件',
    loading: '加载中...',
    searchPlaceholder: '搜索文件...',
    name: '名称',
    size: '大小',
    type: '类型',
    modifiedTime: '修改时间',
    folder: '文件夹',
    selectAll: '全选',
    unselectAll: '取消全选',
    selectVisible: '选择当前可见文件',
    unselectVisible: '取消选择当前可见文件',
    selectFile: '选择 {name}',
    previewFile: '预览 {name}',
    downloadFile: '下载 {name}',
    deleteFile: '删除 {name}',
    actions: '操作',
    sortAscending: '按升序排列',
    sortDescending: '按降序排列',
    list: '列表',
    grid: '网格',
    table: '表格',
    tree: '树形',
    listAria: '文件列表',
    gridAria: '文件网格',
    tableAria: '文件表格',
  },

  numberInput: {
    increase: '增加',
    decrease: '减少',
    placeholder: '请输入数字',
  },

  // 面包屑
  breadcrumb: {
    ariaLabel: '面包屑导航',
    currentPage: '当前页面',
  },

  // 标签
  tag: {
    addTag: '新标签',
    addTagButton: '新标签',
    inputPlaceholder: '请输入标签名称',
    confirm: '确认',
    cancel: '取消',
    close: '移除标签',
    duplicate: '标签“{value}”已存在',
  },

  // 图表
  chart: {
    dataZoom: '区域缩放',
    dataZoomRestore: '还原缩放',
    line: '折线图',
    bar: '柱状图',
    stack: '堆叠',
    tiled: '取消堆叠',
    keyboardInstructions: '使用方向键浏览数据，Home 和 End 跳至首尾，Enter 激活，Escape 清除高亮。',
    dataNavigation: '图表数据导航',
    chart: '图表',
    loading: '图表加载中...',
    noData: '暂无数据',
    saveAsImage: '保存为图片',
    dataView: '数据视图',
    restore: '还原',
    zoomIn: '放大',
    zoomOut: '缩小',
    reset: '重置',
    download: '下载',
    fullscreen: '全屏',
    exitFullscreen: '退出全屏',
  },

  // 验证码输入
  verificationCode: {
    ariaLabel: '验证码输入',
    cellLabel: '第 {current} 位，共 {total} 位',
    placeholder: '请输入验证码',
    showCode: '显示验证码',
    hideCode: '隐藏验证码',
    complete: '验证码输入完成',
    submit: '提交验证码',
    clear: '清空验证码',
    error: '验证码错误',
    success: '验证码正确',
    loading: '验证中...',
    autoSubmit: '即将自动提交',
  },
} satisfies BuiltInLocale;

export default zhCN;
