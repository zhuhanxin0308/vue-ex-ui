const enUS = {
  // 评分控件
  rate: { label: 'Rating' },
  steps: { navigation: 'Steps navigation' },
  // Common
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    ok: 'OK',
    close: 'Close',
    loading: 'Loading...',
    noData: 'No Data',
    more: 'More',
    collapse: 'Collapse',
    expand: 'Expand',
    clear: 'Clear',
    today: 'Today',
    prevYear: 'Previous Year',
    nextYear: 'Next Year',
    prevMonth: 'Previous Month',
    nextMonth: 'Next Month',
    validationError: 'Validation failed',
  },

  // Form validators
  validators: {
    required: 'This field is required',
    type: 'Invalid value type',
    email: 'Please enter a valid email address',
    phone: 'Please enter a valid mobile number',
    url: 'Please enter a valid URL',
    number: 'Please enter a valid number',
    integer: 'Please enter an integer',
    float: 'Please enter a number with a fractional part',
    min: 'At least {min} characters required',
    max: 'No more than {max} characters allowed',
    minValue: 'Value cannot be less than {min}',
    maxValue: 'Value cannot be greater than {max}',
    len: 'Must be exactly {len} characters or items',
    pattern: 'Invalid format',
    enum: 'Value is not in the allowed set',
  },

  // Button
  button: {
    loading: 'Loading...',
    submit: 'Submit',
    reset: 'Reset',
    search: 'Search',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    add: 'Add',
  },

  // Input
  input: {
    clear: 'Clear',
    showPassword: 'Show Password',
    hidePassword: 'Hide Password',
    validationSuccess: 'Validation passed',
    validationFailed: 'Validation failed',
  },

  // Empty
  empty: {
    description: 'No Data',
    imageAlt: 'Empty',
    noData: 'No Data',
    noResult: 'No Results Found',
    error: 'Something Went Wrong',
    networkError: 'Network Error, Please Retry',
  },

  // Heatmap
  heatmap: {
    empty: 'No Data',
    less: 'Less',
    more: 'More',
    ariaLabel: 'Data heatmap',
    legend: 'Color scale from less to more',
    invalidRange: 'The date range must be valid and no longer than 366 days',
  },

  // List
  list: {
    loading: 'Loading...',
    loadMore: 'Load More',
    noMore: 'No More Data',
    empty: 'No Data',
  },

  // Loading
  loading: {
    loading: 'Loading...',
  },

  // Virtual List
  virtualList: {
    loading: 'Loading...',
    empty: 'No Data',
  },

  // Progress
  progress: {
    success: 'Success',
    exception: 'Exception',
    active: 'Active',
    normal: 'Normal',
  },

  // QRCode
  qrcode: {
    ariaLabel: 'QR Code: {value}',
    loading: 'Generating...',
    error: 'QR Code generation failed',
    download: 'Download QR Code',
  },

  // Barcode
  barcode: {
    label: 'Barcode',
    generating: 'Generating...',
    error: 'Barcode generation failed',
    download: 'Download Barcode',
    invalidValue: 'Invalid barcode value',
    invalidFormat: 'Unsupported barcode format',
    valueTooLong: 'Barcode value must not exceed {max} characters',
    loadFailed: 'Unable to load the barcode renderer',
    pixelLimit: 'Barcode image exceeds browser safe pixel limits',
  },

  // Slider
  slider: {
    button: 'Slider button',
    input: 'Slider input',
    startValue: 'Start value',
    endValue: 'End value',
    startInput: 'Start value input',
    endInput: 'End value input',
  },

  // Alert
  alert: {
    close: 'Close',
  },

  // Anchor navigation
  anchor: {
    label: 'Anchor navigation',
  },

  // Back to top
  backTop: {
    label: 'Back to top',
  },

  // Table
  table: {
    editError: 'Unable to save this row. Please retry.',
    editConflict: 'This row changed while editing. Cancel and edit the latest record.',
    editCell: 'Edit {column}',
    actions: 'Actions',
    resizeColumn: 'Resize {column}',
    moveColumnBefore: 'Move {column} before the previous column',
    moveColumnAfter: 'Move {column} after the next column',
    reorderColumn: 'Reorder {column}',
    loading: 'Loading...',
    empty: 'No Data',
    selectAll: 'Select All',
    selectRow: 'Select Row',
    selectRowAria: 'Select row {index}',
    expand: 'Expand',
    collapse: 'Collapse',
    filter: 'Filter',
    sort: 'Sort',
    copy: 'Copy',
    copied: 'Copied',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    total: 'Total {total} items',
    page: 'Page',
    pageSize: 'Page Size',
    prev: 'Previous',
    next: 'Next',
    jumpTo: 'Jump to',
    go: 'Go',
  },

  // Pagination
  pagination: {
    pagination: 'Pagination',
    total: 'Total {total} items',
    page: 'Page',
    pageSize: 'Page Size',
    prev: 'Previous',
    next: 'Next',
    prev5: 'Previous 5 pages',
    next5: 'Next 5 pages',
    pageNumber: 'Page {page}',
    jumpTo: 'Jump to',
    go: 'Go',
    first: 'First',
    last: 'Last',
  },

  // Panel
  panel: {
    loading: 'Loading...',
    noData: 'No Data',
  },

  // Avatar
  avatar: {
    alt: 'Avatar',
    loadError: 'Image load failed',
    loading: 'Loading...',
    clickToReload: 'Click to reload',
    userAvatar: 'User avatar',
    groupMore: '{count} more',
    imageAvatar: 'Image avatar',
    iconAvatar: 'Icon avatar',
    textAvatar: 'Text avatar',
    retryLoad: 'Retry loading',
    avatarGroup: 'Avatar group',
    moreAvatars: 'More avatars',
  },

  // Badge
  badge: {
    more: '{count}+',
    dot: 'Notification indicator',
    status: 'Status indicator',
  },

  // Card
  card: {
    loading: 'Loading...',
    noData: 'No Data',
    more: 'More',
    actions: 'Actions',
    expand: 'Expand',
    collapse: 'Collapse',
  },

  // Image
  image: {
    loading: 'Loading...',
    error: 'Load Error',
    preview: 'Preview',
    openPreview: 'Preview {alt}',
    previewDialog: 'Preview: {alt}',
    previewLoading: 'Loading preview...',
    previewError: 'Preview failed to load',
    closePreview: 'Close preview',
    retry: 'Retry',
    alt: 'Image',
  },

  // Link
  link: {
    external: 'External Link',
  },

  // Typography
  typography: {
    copy: 'Copy',
    copied: 'Copied',
    edit: 'Edit',
    expand: 'Expand',
    collapse: 'Collapse',
  },

  // Watermark
  watermark: {
    text: 'EX-UI',
  },

  // Icon
  icon: {
    loading: 'Loading...',
  },

  // Divider
  divider: {
    text: 'Divider',
    separator: 'Separator',
    horizontal: 'Horizontal divider',
    vertical: 'Vertical divider',
  },

  // Space
  space: {
    // No specific translations needed
  },

  // Ellipsis
  ellipsis: {
    expand: 'Expand',
    collapse: 'Collapse',
  },

  // Dialog
  dialog: {
    label: 'Dialog',
    close: 'Close',
    confirm: 'Confirm',
    cancel: 'Cancel',
    ok: 'OK',
  },

  // Drawer
  drawer: {
    close: 'Close',
    ok: 'OK',
    cancel: 'Cancel',
  },

  // Time Picker
  timePicker: {
    selectTime: 'Select Time',
    selectRange: 'Select time range',
    rangeSeparator: 'to',
    invalidRangeOrder: 'The end time must not be earlier than the start time.',
    hour: 'Hour',
    minute: 'Minute',
    second: 'Second',
    now: 'Now',
    confirm: 'Confirm',
    clear: 'Clear',
    startTime: 'Start time',
    endTime: 'End time',
  },

  // Color Picker
  colorPicker: {
    confirm: 'Confirm',
    clear: 'Clear',
    hex: 'HEX',
    trigger: 'Choose color',
    panel: 'Color picker panel',
    saturationValue: 'Saturation and brightness',
    hue: 'Hue',
    alpha: 'Opacity',
    selectColor: 'Choose color',
  },

  // Tree Select
  treeSelect: {
    placeholder: 'Please select',
    noData: 'No data',
    loading: 'Loading...',
    clear: 'Clear',
    removeTag: 'Remove selection',
    searchPlaceholder: 'Search...',
  },

  // Date Picker
  datePicker: {
    placeholder: 'Select date',
    disabledTime: 'This time is unavailable. Adjust the hour, minute, or second.',
    panel: 'Date picker panel',
    startDate: 'Start date',
    endDate: 'End date',
    rangeSeparator: 'to',
    weekdaysShort: 'Su,Mo,Tu,We,Th,Fr,Sa',
    monthsShort: 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec',
  },

  // Calendar
  calendar: {
    checkedIn: 'Checked in',
    prevYear: 'Previous year',
    nextYear: 'Next year',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    prevWeek: 'Previous week',
    nextWeek: 'Next week',
    prevDay: 'Previous day',
    nextDay: 'Next day',
    yearFormat: '{year}',
    monthFormat: 'M{month}',
    dayFormat: 'D{day}',
    weekFormat: 'Week {week}',
    weekdaysShort: 'Su,Mo,Tu,We,Th,Fr,Sa',
    noEvents: 'No events',
    modeDay: 'Day',
    modeWeek: 'Week',
    modeMonth: 'Month',
    modeYear: 'Year',
  },

  // Page Header
  pageHeader: {
    back: 'Back',
    breadcrumb: 'Breadcrumb',
  },

  // Timeline
  timeline: {
    horizontal: 'Horizontal timeline',
    vertical: 'Vertical timeline',
  },

  // Checkbox
  checkbox: {
    checked: 'Checked',
    unchecked: 'Unchecked',
    indeterminate: 'Indeterminate',
    selectAll: 'Select All',
    unselectAll: 'Unselect All',
    validationError: 'Validation failed',
    minError: 'Select at least {min} items',
    maxError: 'Select at most {max} items',
  },

  // Collapse
  collapse: {
    expand: 'Expand',
    collapse: 'Collapse',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',
  },

  // Selector
  selector: {
    loadError: 'Unable to load options. Please retry.',
    retry: 'Retry',
    placeholder: 'Select',
    searchPlaceholder: 'Search...',
    noData: 'No Data',
    loading: 'Loading...',
    clear: 'Clear',
    createItem: 'Create "{label}"',
    selectedCount: '{count} selected',
    removeTagAria: 'Remove {label}',
    comboboxLabel: 'Select option',
  },

  // 树节点异步加载
  tree: {
    loading: 'Loading child nodes',
    loadError: 'Failed to load child nodes',
    retryLoad: 'Retry loading',
  },

  // Skeleton
  skeleton: {
    loading: 'Loading',
    loadingContent: 'Content is loading, please wait...',
    avatar: 'Avatar placeholder',
    title: 'Title placeholder',
    paragraph: 'Paragraph placeholder',
    image: 'Image placeholder',
    button: 'Button placeholder',
    card: 'Card placeholder',
    list: 'List placeholder',
    table: 'Table placeholder',
    article: 'Article placeholder',
    userCard: 'User card placeholder',
    imageCard: 'Image card placeholder',
    listItem: 'List item placeholder',
    tableRow: 'Table row placeholder',
    template: 'Template placeholder',
    custom: 'Custom placeholder',
    animationPulse: 'Pulse animation',
    animationWave: 'Wave animation',
    animationNone: 'No animation',
    sizeSmall: 'Small size',
    sizeDefault: 'Default size',
    sizeLarge: 'Large size',
    shapeCircle: 'Circle shape',
    shapeSquare: 'Square shape',
    active: 'Active state',
    inactive: 'Inactive state',
  },

  // Layout
  layout: {
    sider: {
      label: 'Sidebar',
      expand: 'Expand sidebar',
      collapse: 'Collapse sidebar',
    },
  },

  // Tabs
  tabs: {
    selectTab: 'Select tab',
    add: 'Add',
    close: 'Close',
    more: 'More',
  },

  // Menu
  menu: {
    expand: 'Expand',
    collapse: 'Collapse',
    menu: 'Menu',
    submenu: 'Submenu',
    menuItem: 'Menu Item',
    search: 'Search menu',
    empty: 'No matching items',
  },

  // Notification
  notification: {
    close: 'Close',
    info: 'Info',
    success: 'Success',
    warning: 'Warning',
    error: 'Error',
    primary: 'Notification',
  },

  // Message
  message: {
    close: 'Close',
    info: 'Info',
    success: 'Success',
    warning: 'Warning',
    error: 'Error',
    primary: 'Message',
    loading: 'Loading',
  },

  // Code
  code: {
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed',
    edit: 'Edit',
    readonly: 'Read Only',
    codeBlock: 'code block',
    editor: 'Code editor',
    tabExitInstructions: 'Press Escape, then Tab or Shift+Tab to leave the code editor.',
    tabExitReady: 'Tab and Shift+Tab now leave the code editor.',
  },

  // Carousel
  carousel: {
    carousel: 'Carousel',
    slide: 'Slide',
    previous: 'Previous',
    next: 'Next',
    goToSlide: 'Go to slide',
  },

  // Cascader
  cascader: {
    placeholder: 'Please select',
    noData: 'No Data',
    noSearchResults: 'No matching results',
    loading: 'Loading...',
    panel: 'Cascader options',
    searchResults: 'Search results',
    currentPath: 'Current path',
    allOptions: 'All options',
    level: 'Level {level}',
  },

  // File Management
  fileUpload: {
    selectFile: 'Select File',
    uploadGroup: 'File upload',
    dragHint: 'Click or drag files to this area to upload',
    dragDescription: 'Support for single or bulk upload',
    acceptTip: 'Supported formats: {accept}',
    maxFileSizeTip: 'Each file must not exceed {size}',
    previewFile: 'Preview {name}',
    removeFile: 'Remove {name}',
    uploadProgress: 'Upload progress for {name}',
    statusReady: 'Ready to upload',
    statusQueued: 'Queued',
    statusPaused: 'Paused',
    statusCancelling: 'Cancelling',
    startUpload: 'Upload {name}',
    pauseUpload: 'Pause upload {name}',
    resumeUpload: 'Resume upload {name}',
    retryUpload: 'Retry upload {name}',
    cancelUpload: 'Cancel upload {name}',
    statusUploading: 'Uploading',
    statusSuccess: 'Uploaded',
    statusError: 'Upload failed',
  },

  fileDownload: {
    download: 'Download',
    downloading: 'Downloading...',
    downloadRequested: 'Download requested',
    downloadReady: 'Download ready',
    downloadError: 'Download Failed',
    progressLabel: 'Download progress',
  },

  filePreview: {
    preview: 'Preview',
    downloadFile: 'Download file',
    loading: 'Loading...',
    loadFailed: 'Unable to load this file',
    textTooLarge: 'This text file is too large to preview',
    empty: 'No file to preview',
    invalidSource: 'This file address cannot be previewed',
    closePreview: 'Close preview',
    previousFile: 'Previous file',
    nextFile: 'Next file',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetZoom: 'Reset zoom',
    rotateCounterclockwise: 'Rotate counterclockwise',
    rotateClockwise: 'Rotate clockwise',
    pdfDocument: 'PDF document',
    unsupported: 'Preview not supported for this file type',
  },

  imageCrop: {
    editor: 'Image crop editor',
    toolbar: 'Crop actions',
    cancel: 'Cancel',
    confirmCrop: 'Confirm crop',
    reset: 'Reset',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    rotateLeft: 'Rotate left',
    rotateRight: 'Rotate right',
    sourceLoading: 'Loading image',
    cropArea: 'Crop area',
    resizeNorth: 'Resize crop area north',
    resizeSouth: 'Resize crop area south',
    resizeEast: 'Resize crop area east',
    resizeWest: 'Resize crop area west',
    resizeNorthwest: 'Resize crop area northwest',
    resizeNortheast: 'Resize crop area northeast',
    resizeSouthwest: 'Resize crop area southwest',
    resizeSoutheast: 'Resize crop area southeast',
  },

  imageCompress: {
    compressing: 'Compressing...',
    compressError: 'Compress Failed',
    loadError: 'Image loading failed',
    download: 'Download',
    reset: 'Reset',
    original: 'Original',
    compressed: 'Compressed',
    preview: 'Image compression comparison',
    sourceLoading: 'Loading source image',
    noPreview: 'No image preview',
    mode: 'Compress mode',
    targetSize: 'Target size (KB)',
    maxWidth: 'Max width (px)',
    maxHeight: 'Max height (px)',
    outputFormat: 'Output format',
    startCompress: 'Start compress',
    qualityFirst: 'Quality first',
    sizeFirst: 'Size first',
    dimensionFirst: 'Dimension first',
    compressQuality: 'Quality',
  },

  fileList: {
    sortBy: 'Sort by',
    empty: 'No files',
    loading: 'Loading...',
    searchPlaceholder: 'Search files...',
    name: 'Name',
    size: 'Size',
    type: 'Type',
    modifiedTime: 'Modified',
    folder: 'Folder',
    selectAll: 'Select All',
    unselectAll: 'Unselect All',
    selectVisible: 'Select visible files',
    unselectVisible: 'Unselect visible files',
    selectFile: 'Select {name}',
    previewFile: 'Preview {name}',
    downloadFile: 'Download {name}',
    deleteFile: 'Delete {name}',
    actions: 'Actions',
    sortAscending: 'Sort ascending',
    sortDescending: 'Sort descending',
    list: 'List',
    grid: 'Grid',
    table: 'Table',
    tree: 'Tree',
    listAria: 'File list',
    gridAria: 'File grid',
    tableAria: 'File table',
  },

  numberInput: {
    increase: 'Increase',
    decrease: 'Decrease',
    placeholder: 'Please enter a number',
  },

  // Breadcrumb
  breadcrumb: {
    ariaLabel: 'Breadcrumb navigation',
    currentPage: 'Current page',
  },

  // Tag
  tag: {
    addTag: 'New Tag',
    addTagButton: 'New Tag',
    inputPlaceholder: 'Enter tag name',
    confirm: 'Confirm',
    cancel: 'Cancel',
    close: 'Remove tag',
    duplicate: 'Tag "{value}" already exists',
  },

  // Chart
  chart: {
    dataZoom: 'Zoom area',
    dataZoomRestore: 'Restore zoom',
    line: 'Line',
    bar: 'Bar',
    stack: 'Stack',
    tiled: 'Unstack',
    keyboardInstructions:
      'Use arrow keys to explore data, Home and End to jump, Enter to activate, and Escape to clear the highlight.',
    dataNavigation: 'Chart data navigation',
    chart: 'Chart',
    loading: 'Chart loading...',
    noData: 'No Data',
    saveAsImage: 'Save as Image',
    dataView: 'Data View',
    restore: 'Restore',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    reset: 'Reset',
    download: 'Download',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
  },

  // Verification Code
  verificationCode: {
    ariaLabel: 'Verification code input',
    cellLabel: 'Digit {current} of {total}',
    placeholder: 'Enter verification code',
    showCode: 'Show code',
    hideCode: 'Hide code',
    complete: 'Verification code complete',
    submit: 'Submit verification code',
    clear: 'Clear verification code',
    error: 'Verification code error',
    success: 'Verification code correct',
    loading: 'Verifying...',
    autoSubmit: 'Auto-submitting soon',
  },
};

export type BuiltInLocale = typeof enUS;

export default enUS;
