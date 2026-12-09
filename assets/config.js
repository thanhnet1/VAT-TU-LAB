/* =====================================================================
   assets/config.js – CẤU HÌNH HỆ THỐNG, CÂY THƯ MỤC & ĐỒNG BỘ ĐA THIẾT BỊ
   Phiên bản: 2026.11.23-2
   ===================================================================== */
(function () {
  'use strict';

  function isPlainObject(val) {
    return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
  }

  var prev = isPlainObject(window.APP_CONFIG) ? window.APP_CONFIG : {};
  var extSync = isPlainObject(window.LAB_SYNC_CONFIG) ? window.LAB_SYNC_CONFIG : {};
  var prevSync = Object.assign(
    {},
    extSync,
    isPlainObject(prev.sync) ? prev.sync : {}
  );
  var prevFb = Object.assign(
    {},
    isPlainObject(extSync.firebase) ? extSync.firebase : {},
    isPlainObject(prevSync.firebase) ? prevSync.firebase : {}
  );

  var defaultFirebase = {
    apiKey: 'AIzaSyAzE8Eb7Jd2j2FTt6nVw3gJ57ENBV-soeA',
    authDomain: 'minigame-8a94c.firebaseapp.com',
    databaseURL: 'https://minigame-8a94c-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'minigame-8a94c',
    storageBucket: 'minigame-8a94c.firebasestorage.app',
    messagingSenderId: '604735984087',
    appId: '1:604735984087:web:83b5926e168efb02c6bb92',
    measurementId: 'G-4FXBFBE74T'
  };

  var mergedFb = Object.assign({}, defaultFirebase, prevFb);
  if (prevFb.databaseURL && !mergedFb.projectId) {
    var m = String(prevFb.databaseURL).match(
      /^https:\/\/([a-z0-9-]+?)(?:-default-rtdb)?(?:\.[a-z0-9-]+)?\.firebaseio\.com/i
    );
    if (m && m[1]) mergedFb.projectId = m[1];
  }
  if (!mergedFb.databaseURL && mergedFb.projectId) {
    mergedFb.databaseURL =
      'https://' + String(mergedFb.projectId).trim() + '-default-rtdb.asia-southeast1.firebasedatabase.app';
  }
  if (!mergedFb.storageBucket && mergedFb.projectId) {
    mergedFb.storageBucket = String(mergedFb.projectId).trim() + '.firebasestorage.app';
  }

  var workspace = String(prevSync.workspace || 'lab-xvt').trim() || 'lab-xvt';
  var channel = String(prevSync.channel || 'vat-tu-tai-san').trim() || 'vat-tu-tai-san';
  var basePath = workspace + '/' + channel;

  var defaultPaths = {
    state: basePath + '/state',
    sheets: basePath + '/sheets',
    customFolders: basePath + '/customFolders',
    slips: basePath + '/slips',
    meta: basePath + '/meta'
  };

  // Chỉ giữ rootPath / paths tùy chỉnh nếu người dùng truyền tường minh và khớp workspace/channel hiện tại
  var hasExplicitRootPath = typeof prevSync.rootPath === 'string' && prevSync.rootPath.trim().length > 0;
  var resolvedRootPath = hasExplicitRootPath ? prevSync.rootPath.trim() : basePath;
  if (resolvedRootPath.indexOf(basePath) !== 0 && !prevSync.allowCustomRootPath) {
    resolvedRootPath = basePath;
  }

  var customPaths = isPlainObject(prevSync.paths) ? prevSync.paths : {};
  var resolvedPaths = {
    state: customPaths.state || resolvedRootPath + '/state',
    sheets: customPaths.sheets || resolvedRootPath + '/sheets',
    customFolders: customPaths.customFolders || resolvedRootPath + '/customFolders',
    slips: customPaths.slips || resolvedRootPath + '/slips',
    meta: customPaths.meta || resolvedRootPath + '/meta'
  };

  var normalizedSync = Object.assign(
    {
      provider: 'firebase',
      mode: 'two-way',
      workspace: workspace,
      channel: channel,
      rootPath: resolvedRootPath,
      paths: resolvedPaths,
      sdkBase: 'https://www.gstatic.com/firebasejs/10.12.2/',
      autoSync: true,
      realtime: true,
      pullOnFocus: true,
      pullOnVisible: true,
      debounceMs: 250,
      pollIntervalMs: 15000,
      syncFolders: true,
      syncSlips: true,
      conflictStrategy: 'last-write-wins'
    },
    prevSync,
    {
      workspace: workspace,
      channel: channel,
      rootPath: resolvedRootPath,
      paths: Object.assign({}, defaultPaths, resolvedPaths),
      firebase: mergedFb
    }
  );

  var defaultTreeMenu = [
    {
      id: 'truyen-dan-thiet-bi',
      label: 'Truyền dẫn Thiết bị',
      icon: '📁',
      defaultCollapsed: true,
      children: [
        {
          id: 'infinera',
          label: 'Infinera',
          icon: '📂',
          defaultCollapsed: true,
          children: [
            { id: 'xtc10', label: 'XTC10', icon: '📄', matchKeywords: ['xtc10', 'xtc-10'] },
            { id: 'mtc9', label: 'MTC9', icon: '📄', matchKeywords: ['mtc9', 'mtc-9'] },
            { id: 'otc9', label: 'OTC9', icon: '📄', matchKeywords: ['otc9', 'otc-9'] }
          ]
        },
        {
          id: 'ciena',
          label: 'Ciena',
          icon: '📂',
          defaultCollapsed: true,
          children: [
            { id: 'ciena-5430', label: '5430', icon: '📄', matchKeywords: ['5430', '6500t', '6500'] },
            { id: 'ciena-ome', label: 'OME', icon: '📄', matchKeywords: ['ome'] },
            { id: 'ciena-bb', label: 'BB', icon: '📄', matchKeywords: ['ciena bb', 'bb'] }
          ]
        },
        {
          id: 'huawei',
          label: 'Huawei',
          icon: '📂',
          defaultCollapsed: true,
          children: [
            { id: 'hw-6800', label: 'HW 6800', icon: '📄', matchKeywords: ['hw6800', 'hw 6800', '6800'] },
            { id: 'hw-8800', label: 'HW 8800', icon: '📄', matchKeywords: ['hw8800', 'hw 8800', '8800'] },
            { id: 'hw-7500', label: 'HW 7500', icon: '📄', matchKeywords: ['hw7500', 'hw 7500', '7500'] },
            { id: 'hw-3500', label: 'HW 3500', icon: '📄', matchKeywords: ['hw3500', 'hw 3500', '3500'] },
            { id: 'hw-3900', label: 'HW 3900', icon: '📄', matchKeywords: ['hw3900', 'hw 3900', '3900'] }
          ]
        },
        {
          id: 'nokia',
          label: 'Nokia',
          icon: '📂',
          defaultCollapsed: true,
          children: [
            { id: 'nokia-bb', label: 'BB1', icon: '📄', matchKeywords: ['nokia', 'bb1', '3kc'] }
          ]
        },
        {
          id: 'ribbon-ericson',
          label: 'Ribbon - Ericson',
          icon: '📄',
          matchKeywords: ['ribbon', 'ericson', 'ericsson', 'mhl3000', 'oms3255']
        }
      ]
    },
    {
      id: 'thiet-bi-ip',
      label: 'Thiết bị IP',
      icon: '📁',
      allowCreate: true,
      defaultCollapsed: true,
      matchKeywords: ['ip', 'router', 'switch', 'asr9010', 'mx2008', 'ne40e'],
      children: []
    },
    {
      id: 'thiet-bi-vsat',
      label: 'Thiết bị VSAT',
      icon: '📁',
      allowCreate: true,
      defaultCollapsed: true,
      matchKeywords: ['vsat', 'skyedge', 'lnb', 'buc'],
      children: []
    },
    {
      id: 'thiet-bi-vo-tuyen',
      label: 'Thiết bị vô tuyến',
      icon: '📁',
      allowCreate: true,
      defaultCollapsed: true,
      matchKeywords: ['vo tuyen', 'vô tuyến', 'radio', 'rrus', 'baseband'],
      children: []
    },
    {
      id: 'vat-tu-do-luong',
      label: 'Vật tư đo lường',
      icon: '📄',
      matchKeywords: ['do luong', 'đo lường', 'do kiem', 'đo kiểm', 'vt do kiem']
    },
    {
      id: 'vat-tu-sua-chua',
      label: 'Vật tư sửa chữa',
      icon: '📄',
      matchKeywords: ['sua chua', 'sửa chữa', 'hu hong', 'hư hỏng']
    },
    {
      id: 'vat-tu-khong-ro-nguon-goc',
      label: 'Vật tư không rõ nguồn gốc',
      icon: '📄',
      matchKeywords: ['khong ro', 'không rõ', 'ko ro nguon', 'không rõ nguồn gốc']
    },
    {
      id: 'tai-san',
      label: 'Tài sản',
      icon: '📁',
      allowCreate: true,
      defaultCollapsed: true,
      matchKeywords: ['tai san', 'tài sản'],
      children: []
    }
  ];

  var defaultSheetRouteMap = {
    'xtc10': 'xtc10',
    'mtc9': 'mtc9',
    'otc9': 'otc9',
    'ciena-5430': 'ciena-5430',
    'ciena-ome': 'ciena-ome',
    'ciena-bb': 'ciena-bb',
    'hw-6800': 'hw-6800',
    'hw-8800': 'hw-8800',
    'hw-7500': 'hw-7500',
    'hw-3500': 'hw-3500',
    'hw-3900': 'hw-3900',
    'nokia-bb': 'nokia-bb',
    'ribbon-ericson': 'ribbon-ericson',
    'thiet-bi-ip': 'thiet-bi-ip',
    'thiet-bi-vsat': 'thiet-bi-vsat',
    'thiet-bi-vo-tuyen': 'thiet-bi-vo-tuyen',
    'vat-tu-do-luong': 'vat-tu-do-luong',
    'vt-do-kiem': 'vat-tu-do-luong',
    'vat-tu-sua-chua': 'vat-tu-sua-chua',
    'trang-tinh14': 'vat-tu-sua-chua',
    'vat-tu-khong-ro-nguon-goc': 'vat-tu-khong-ro-nguon-goc',
    'khong-ro-ng': 'vat-tu-khong-ro-nguon-goc',
    'hang-ton-kho': 'vat-tu-khong-ro-nguon-goc',
    'ton-kho-xvt-26-10-2026': 'vat-tu-khong-ro-nguon-goc',
    'tai-san': 'tai-san'
  };

  var defaultBlockRouteMap = {
    'xtc10': 'xtc10',
    'mtc9': 'mtc9',
    'otc9': 'otc9',
    '5430': 'ciena-5430',
    '6500t': 'ciena-5430',
    'ome': 'ciena-ome',
    'bb': 'ciena-bb',
    'hw6800': 'hw-6800',
    'hw 6800': 'hw-6800',
    'hw8800': 'hw-8800',
    'hw 8800': 'hw-8800',
    'hw7500': 'hw-7500',
    'hw 7500': 'hw-7500',
    'hw3500': 'hw-3500',
    'hw 3500': 'hw-3500',
    'hw3900': 'hw-3900',
    'hw 3900': 'hw-3900',
    'nokia': 'nokia-bb',
    'bb1': 'nokia-bb',
    'ribbon': 'ribbon-ericson',
    'ericson': 'ribbon-ericson',
    'ericsson': 'ribbon-ericson',
    'mhl3000': 'ribbon-ericson',
    'oms3255': 'ribbon-ericson',
    'vt do kiem': 'vat-tu-do-luong',
    'do luong': 'vat-tu-do-luong',
    'sua chua': 'vat-tu-sua-chua',
    'khong ro': 'vat-tu-khong-ro-nguon-goc'
  };

  var defaultSheetLabels = {
    'truyen-dan-thiet-bi': 'Truyền dẫn Thiết bị',
    'infinera': 'Infinera',
    'xtc10': 'XTC10',
    'mtc9': 'MTC9',
    'otc9': 'OTC9',
    'ciena': 'Ciena',
    'ciena-5430': '5430',
    'ciena-ome': 'OME',
    'ciena-bb': 'BB',
    'huawei': 'Huawei',
    'hw-6800': 'HW 6800',
    'hw-8800': 'HW 8800',
    'hw-7500': 'HW 7500',
    'hw-3500': 'HW 3500',
    'hw-3900': 'HW 3900',
    'nokia': 'Nokia',
    'nokia-bb': 'BB1',
    'ribbon-ericson': 'Ribbon - Ericson',
    'thiet-bi-ip': 'Thiết bị IP',
    'thiet-bi-vsat': 'Thiết bị VSAT',
    'thiet-bi-vo-tuyen': 'Thiết bị vô tuyến',
    'vat-tu-do-luong': 'Vật tư đo lường',
    'vat-tu-sua-chua': 'Vật tư sửa chữa',
    'vat-tu-khong-ro-nguon-goc': 'Vật tư không rõ nguồn gốc',
    'tai-san': 'Tài sản'
  };

  var defaultColorMeaning = {
    '92D050': 'Sẵn sàng sử dụng',
    '00B050': 'Tài sản đang quản lý',
    'FFFF00': 'Đang theo dõi / chờ kiểm tra',
    'FFC000': 'Đang mượn / điều chuyển',
    'FF0000': 'Hư hỏng / cần sửa chữa'
  };

  var defaultAuthUsers = {
    admin: {
      email: 'admin@lab-xvt.local',
      role: 'admin',
      name: 'Quản trị viên'
    },
    khach: {
      email: 'khach@lab-xvt.local',
      role: 'guest',
      name: 'Khách xem kho'
    }
  };

  var finalConfig = Object.assign({}, prev, {
    title: prev.title || 'Tài sản – Vật tư Truyền dẫn LAB',
    subtitle: prev.subtitle || 'Quản lý kho & thiết bị truyền dẫn',
    sourceLabel: prev.sourceLabel || 'Nguồn',
    sourceOptions: Array.isArray(prev.sourceOptions) && prev.sourceOptions.length
      ? prev.sourceOptions
      : ['Vật tư', 'Tài sản', 'Đo kiểm', 'Sửa chữa', 'Không rõ nguồn'],
    defaultSource: prev.defaultSource || 'Không rõ nguồn',
    tableColumns: Array.isArray(prev.tableColumns) && prev.tableColumns.length
      ? prev.tableColumns
      : ['Nguồn', 'STT', 'Tên Vật Tư', 'Serial', 'Mã VT', 'Part number', 'Ghi chú'],
    storageKey: prev.storageKey || 'vat-tu-tai-san-lab-v2',
    maxSearchResults: typeof prev.maxSearchResults === 'number' && prev.maxSearchResults > 0
      ? prev.maxSearchResults
      : 400,
    splitTablesByTitle: prev.splitTablesByTitle !== undefined ? prev.splitTablesByTitle : true,

    treeMenu: Array.isArray(prev.treeMenu) && prev.treeMenu.length ? prev.treeMenu : defaultTreeMenu,
    sheetRouteMap: Object.assign({}, defaultSheetRouteMap, isPlainObject(prev.sheetRouteMap) ? prev.sheetRouteMap : {}),
    blockRouteMap: Object.assign({}, defaultBlockRouteMap, isPlainObject(prev.blockRouteMap) ? prev.blockRouteMap : {}),
    sheetLabels: Object.assign({}, defaultSheetLabels, isPlainObject(prev.sheetLabels) ? prev.sheetLabels : {}),
    colorMeaning: Object.assign({}, defaultColorMeaning, isPlainObject(prev.colorMeaning) ? prev.colorMeaning : {}),
    authUsers: Object.assign({}, defaultAuthUsers, isPlainObject(prev.authUsers) ? prev.authUsers : {}),
    sync: normalizedSync
  });

  window.APP_CONFIG = finalConfig;
  window.LAB_SYNC_CONFIG = Object.assign({}, extSync, normalizedSync);
})();
