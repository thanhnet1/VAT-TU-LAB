/* =====================================================================
   assets/app.js – VẬT TƯ – TÀI SẢN
   - Tự động sử dụng cây thư mục chuẩn nếu APP_CONFIG.treeMenu chưa cấu hình
   - Cây thư mục chuẩn, thu gọn mặc định; "VT-TS điều chuyển" nằm cùng cấp "Tài sản"
   - Mỗi thư mục "Tài sản cố định", "Công cụ dụng cụ", "MX960", "MX2000", "MX2008",
     "Thiết bị IP khác", "Module / XSP / SFP các loại" chỉ xuất hiện duy nhất 1 lần
   - Đồng bộ dữ liệu hai chiều mượt mà trên nhiều thiết bị (qua Sync)
   - Tổng quan thống kê + màu phân biệt trạng thái + trạng thái đồng bộ
   - Tìm kiếm toàn bộ tại Trang chủ, tìm trong thư mục tại từng thư mục
   - Nút "+ Thêm vật tư" với danh sách sổ Mã VT / Tên VT / Serial / Part number
   - Nút "VT-TS điều chuyển" + Cột Trạng thái (BBBG, PXK, Tốt, Hỏng) + Chuyển thư mục
   - Giữ bền vững giá trị cột Nguồn và Trạng thái khi tải lại trang / đồng bộ
   - Hiệu ứng làm nổi bật dòng đang thao tác để tránh nhầm sang dòng khác
   ===================================================================== */
(function () {
  'use strict';

  const BUILD = '2026.11.23-2';
  const SOURCE_OPTIONS = ['Vật tư', 'Tài sản', 'Đo kiểm', 'Sửa chữa', 'Không rõ nguồn'];
  const DEFAULT_SOURCE = 'Không rõ nguồn';
  const STATUS_OPTIONS = ['', 'Tốt', 'Hỏng', 'PXK', 'BBBG'];
  const TRANSFER_FOLDER_ID = 'vt-ts-dieu-chuyen';
  const TRANSFER_FOLDER_LABEL = 'VT-TS điều chuyển';
  const STANDARD_COLS = ['Nguồn', 'STT', 'Tên Vật Tư', 'Serial', 'Mã VT', 'Part number', 'Ghi chú', 'Trạng thái'];

  const DEFAULT_TREE_MENU = [
    {
      id: 'truyen-dan-thiet-bi',
      label: 'Truyền dẫn & Thiết bị',
      icon: '📡',
      allowCreate: true,
      defaultGroup: 0,
      children: [
        {
          id: 'thiet-bi-ip',
          label: 'Thiết bị IP',
          icon: '🖧',
          allowCreate: true,
          children: [
            {
              id: 'mx2008',
              label: 'MX2008',
              icon: '📄',
              matchKeywords: ['mx2008', 'mx-2008', 'mx 2008']
            },
            {
              id: 'thiet-bi-ip-khac',
              label: 'Thiết bị IP khác',
              icon: '📄',
              matchKeywords: ['thiet bi ip khac', 'thiết bị ip khác', 'ip khac', 'ip khác', 'asr9010', 'asr 9010', 'ne40e', 'router', 'switch']
            }
          ]
        },
        {
          id: 'thiet-bi-quang-wdm',
          label: 'Thiết bị Quang / WDM',
          icon: '💡',
          allowCreate: true,
          children: [
            { id: 'xtc10', label: 'XTC10', icon: '📄', matchKeywords: ['xtc10', 'xtc-10'] },
            { id: 'mtc9', label: 'MTC9', icon: '📄', matchKeywords: ['mtc9', 'mtc-9'] },
            { id: 'otc9', label: 'OTC9', icon: '📄', matchKeywords: ['otc9', 'otc-'] },
            { id: 'ciena-5430', label: 'Ciena 5430 / 6500T', icon: '📄', matchKeywords: ['5430', '6500t', '6500'] },
            { id: 'ciena-ome', label: 'Ciena OME', icon: '📄', matchKeywords: ['ome'] },
            { id: 'ciena-bb', label: 'Ciena BB', icon: '📄', matchKeywords: ['ciena bb', 'bb'] },
            { id: 'nokia-bb', label: 'Nokia BB', icon: '📄', matchKeywords: ['nokia', 'bb1', '3kc'] },
            { id: 'hw-6800', label: 'Huawei OSN 6800', icon: '📄', matchKeywords: ['6800', 'hw 6800', 'hw6800', 'pss16', 'pss-16', 'pss-64'] },
            { id: 'hw-8800', label: 'Huawei OSN 8800', icon: '📄', matchKeywords: ['8800', 'hw 8800', 'hw8800', 'osn8800'] },
            { id: 'hw-7500', label: 'Huawei OSN 7500', icon: '📄', matchKeywords: ['7500', 'hw 7500', 'hw7500'] },
            { id: 'hw-3500', label: 'Huawei OSN 3500', icon: '📄', matchKeywords: ['3500', 'hw 3500', 'hw3500'] },
            { id: 'hw-3900', label: 'Huawei OSN 3900', icon: '📄', matchKeywords: ['3900', 'hw 3900', 'hw3900'] },
            { id: 'ribbon-ericson', label: 'Ribbon / Ericsson', icon: '📄', matchKeywords: ['ribbon', 'ericson', 'ericsson', 'mhl3000', 'oms3255', '3255'] },
            { id: 'alcatel-1850-1830', label: 'Alcatel 1850/1830', icon: '📄', matchKeywords: ['alcatel 1850/1830', 'alcatel 1850', 'alcatel 1830', 'alcatel', '1850', '1830', '1660', '1662'] },
            { id: 'truyen-dan-khac', label: 'Truyền dẫn khác', icon: '📄', matchKeywords: ['truyền dẫn khác', 'truyen dan khac'] }
          ]
        },
        {
          id: 'thiet-bi-vsat',
          label: 'Thiết bị VSAT',
          icon: '🛰',
          allowCreate: true,
          children: []
        },
        {
          id: 'thiet-bi-vo-tuyen',
          label: 'Thiết bị Vô tuyến',
          icon: '📶',
          allowCreate: true,
          children: []
        },
        {
          id: 'module-xsp-sfp',
          label: 'Module / XSP / SFP các loại',
          icon: '🔌',
          allowCreate: true,
          matchKeywords: ['module', 'xsp', 'sfp', 'qsfp', 'xfp', 'transceiver']
        }
      ]
    },
    {
      id: 'vat-tu-do-luong',
      label: 'Vật tư Đo kiểm',
      icon: '📏',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'vat-tu-sua-chua',
      label: 'Vật tư Sửa chữa',
      icon: '🛠',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'vat-tu-khong-ro-nguon-goc',
      label: 'Vật tư Không rõ nguồn gốc',
      icon: '❓',
      allowCreate: true,
      defaultGroup: 1,
      children: []
    },
    {
      id: 'tai-san',
      label: 'Tài sản',
      icon: '🏛',
      allowCreate: true,
      defaultGroup: 1,
      children: [
        {
          id: 'tai-san-co-dinh',
          label: 'Tài sản cố định',
          icon: '📄',
          matchKeywords: ['tài sản cố định', 'tai san co dinh', 'tscd', 'ts cố định', 'ts co dinh']
        },
        {
          id: 'cong-cu-dung-cu',
          label: 'Công cụ dụng cụ',
          icon: '📄',
          matchKeywords: ['công cụ dụng cụ', 'cong cu dung cu', 'ccdc', 'công cụ', 'dụng cụ']
        }
      ]
    }
  ];

  const RAW_CFG = window.APP_CONFIG || {};
  const hasConfiguredTree = Array.isArray(RAW_CFG.treeMenu) && RAW_CFG.treeMenu.length > 0;

  const CFG = Object.assign({
    title: 'Tài sản – Vật tư Truyền dẫn LAB',
    subtitle: '',
    sourceLabel: 'Nguồn',
    sourceOptions: SOURCE_OPTIONS,
    defaultSource: DEFAULT_SOURCE,
    tableColumns: STANDARD_COLS,
    storageKey: 'vat-tu-tai-san-lab-v2',
    groupNames: ['Truyền dẫn & Thiết bị', 'Vật tư & Tài sản khác'],
    sheetRouteMap: {},
    blockRouteMap: {},
    sheetLabels: {},
    colorMeaning: {},
    maxSearchResults: 400,
    treeMenu: hasConfiguredTree ? RAW_CFG.treeMenu : DEFAULT_TREE_MENU
  }, RAW_CFG, {
    treeMenu: hasConfiguredTree ? RAW_CFG.treeMenu : DEFAULT_TREE_MENU
  });

  const SRC_LIST = Array.isArray(CFG.sourceOptions) && CFG.sourceOptions.length
    ? CFG.sourceOptions
    : SOURCE_OPTIONS;

  const COLOR_NAMES = {
    FFFF00: 'Vàng',
    FF0000: 'Đỏ',
    '92D050': 'Xanh lá nhạt',
    '00B050': 'Xanh lá',
    '00B0F0': 'Xanh dương',
    FFC000: 'Cam',
    F79646: 'Cam nhạt',
    FFF2CC: 'Vàng kem',
    '0F243E': 'Xanh đen'
  };

  const SOURCE_BADGE_STYLE = {
    'Vật tư': 'background:#e0f2fe;color:#075985;border-color:#7dd3fc;',
    'Tài sản': 'background:#dcfce7;color:#166534;border-color:#86efac;',
    'Đo kiểm': 'background:#fef9c3;color:#854d0e;border-color:#fde047;',
    'Sửa chữa': 'background:#fee2e2;color:#991b1b;border-color:#fca5a5;',
    'Không rõ nguồn': 'background:#f1f5f9;color:#334155;border-color:#cbd5e1;'
  };

  const STATUS_BADGE_STYLE = {
    BBBG: 'background:#ede9fe;color:#5b21b6;border-color:#c4b5fd;',
    PXK: 'background:#ffedd5;color:#9a3412;border-color:#fdba74;',
    'Tốt': 'background:#dcfce7;color:#166534;border-color:#86efac;',
    'Hỏng': 'background:#fee2e2;color:#991b1b;border-color:#fca5a5;'
  };

  const BTN_STYLE = {
    primary: 'padding:6px 11px;border-radius:7px;border:1px solid #0b3a5b;background:#0b3a5b;color:#ffffff;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;box-shadow:0 1px 2px rgba(11,58,91,.18);',
    folder: 'padding:6px 11px;border-radius:7px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;',
    transfer: 'padding:6px 11px;border-radius:7px;border:1px solid #7c3aed;background:#f5f3ff;color:#5b21b6;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;',
    dangerFolder: 'padding:6px 11px;border-radius:7px;border:1px solid #dc2626;background:#fef2f2;color:#b91c1c;font-size:12.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px;',
    sync: 'padding:6px 11px;border-radius:7px;border:1px solid #0d9488;background:#f0fdfa;color:#0f766e;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;',
    exportBtn: 'padding:6px 11px;border-radius:7px;border:1px solid #16a34a;background:#f0fdf4;color:#15803d;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;',
    neutral: 'padding:6px 11px;border-radius:7px;border:1px solid #cbd5e1;background:#ffffff;color:#1e293b;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;'
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const LS = k => `${CFG.storageKey}:${k}`;
  const clone = o => {
    try { return JSON.parse(JSON.stringify(o)); } catch (_) { return o; }
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const fold = s => String(s || '')
    .replace(/[^\u0000-\u007f]/g, ch => {
      const n = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (ch === 'đ') return 'd';
      if (ch === 'Đ') return 'D';
      return n.length === 1 ? n : ch;
    })
    .toLowerCase();

  const tokensOf = q => fold(q).trim().split(/\s+/).filter(Boolean);
  const isLeafNode = node => !node || !Array.isArray(node.children) || node.children.length === 0;

  const btnHtml = (id, variant, text, extraStyle = '') =>
    `<button type="button"${id ? ` id="${esc(id)}"` : ''} style="${BTN_STYLE[variant] || BTN_STYLE.neutral}${extraStyle}">${text}</button>`;

  const bgOf = hex => {
    const clean = String(hex || '').replace(/^#/, '');
    const n = parseInt(clean, 16);
    if (isNaN(n)) return 'transparent';
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},.28)`;
  };

  const colorLabel = hex => {
    const clean = String(hex || '').replace(/^#/, '').toUpperCase();
    return CFG.colorMeaning[clean] || COLOR_NAMES[clean] || ('#' + clean);
  };

  function toast(msg, ms = 2600) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), ms);
  }

  function hideBoot() {
    const boot = $('#boot');
    if (boot) boot.style.display = 'none';
    const topbar = $('#topbar');
    if (topbar) topbar.hidden = false;
    const layout = $('#layout');
    if (layout) layout.hidden = false;
  }

  function ensureRowFocusStyle() {
    if ($('#labRowFocusStyle')) return;
    const st = document.createElement('style');
    st.id = 'labRowFocusStyle';
    st.textContent = `
      tbody tr.row-focused {
        outline: 2px solid #0284c7;
        outline-offset: -2px;
        background: #e0f2fe !important;
        box-shadow: inset 4px 0 0 #0284c7, 0 2px 8px rgba(2, 132, 199, 0.16);
        transition: background-color 0.16s ease, box-shadow 0.16s ease;
      }
      tbody tr.row-focused td {
        background: transparent !important;
      }
      tbody tr.row-action-pulse {
        animation: labRowPulse 0.55s ease;
      }
      @keyframes labRowPulse {
        0% { background: #bae6fd; box-shadow: inset 5px 0 0 #0369a1; }
        100% { background: #e0f2fe; box-shadow: inset 4px 0 0 #0284c7; }
      }
    `;
    document.head.appendChild(st);
  }

  function highlightRowFocus(tr, pulse = false) {
    if (!tr || !tr.matches('tbody tr[data-row-idx]')) return;
    ensureRowFocusStyle();
    const table = tr.closest('table');
    if (table) {
      $$('tbody tr.row-focused', table).forEach(other => {
        if (other !== tr) other.classList.remove('row-focused', 'row-action-pulse');
      });
    }
    tr.classList.add('row-focused');
    if (pulse) {
      tr.classList.remove('row-action-pulse');
      void tr.offsetWidth;
      tr.classList.add('row-action-pulse');
    }
  }

  function restoreRowFocusByIdx(mainEl, idx) {
    if (idx == null || isNaN(Number(idx))) return;
    const tr = $(`tbody tr[data-row-idx="${Number(idx)}"]`, mainEl);
    if (tr) highlightRowFocus(tr, true);
  }

  function getSyncStatusInfo() {
    const role = localStorage.getItem('lab_user_role') || localStorage.getItem('sync_role') || localStorage.getItem('vat_tu_role') || '';
    const username = localStorage.getItem('lab_username') || localStorage.getItem('sync_user') || localStorage.getItem('vat_tu_user') || '';
    const accountLabel = username ? `${username}${role ? ' (' + role + ')' : ''}` : 'Tự động đồng bộ';
    const btnSync = $('#btnSync');
    const syncApi = window.Sync || {};
    const hasCloudSession = !!(
      syncApi.connected ||
      syncApi.isConnected ||
      syncApi.signedIn ||
      syncApi.user ||
      localStorage.getItem('lab_sync_token') ||
      localStorage.getItem('sync_token') ||
      localStorage.getItem('firebase_user')
    );
    const isConnected = !!(
      hasCloudSession ||
      (btnSync && !btnSync.classList.contains('sync-off') && !btnSync.classList.contains('sync-login'))
    );
    const btnText = btnSync && btnSync.querySelector('span') ? btnSync.querySelector('span').textContent.trim() : '';
    const syncText = btnText || (isConnected ? 'Đã đồng bộ' : 'Chỉ trên máy');
    return { accountLabel, role, syncText, isConnected };
  }

  function sanitizeSheetName(name, usedNames) {
    const base = String(name || 'Sheet').replace(/[\\/?*[\]:]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 31) || 'Sheet';
    let candidate = base;
    let idx = 2;
    while (usedNames.has(candidate.toLowerCase())) {
      const suffix = ` (${idx++})`;
      candidate = base.slice(0, Math.max(1, 31 - suffix.length)) + suffix;
    }
    usedNames.add(candidate.toLowerCase());
    return candidate;
  }

  function inferSourceFromRow(rawText, fallback = CFG.defaultSource || DEFAULT_SOURCE) {
    const f = fold(rawText);
    if (!f) return fallback;
    if (/\bts\b|tai san|tài sản|tscd|ccdc|cong cu dung cu|công cụ dụng cụ/.test(f)) {
      return SRC_LIST.find(x => fold(x).includes('tai san')) || 'Tài sản';
    }
    if (/do kiem|đo kiểm|do luong|đo lường/.test(f)) return SRC_LIST.find(x => fold(x).includes('do kiem')) || 'Đo kiểm';
    if (/sua chua|sửa chữa|hu hong|hư hỏng|\bhong\b|\bhỏng\b|\bloi\b|\blỗi\b/.test(f)) return SRC_LIST.find(x => fold(x).includes('sua chua')) || 'Sửa chữa';
    if (/khong ro|không rõ|ko ro/.test(f)) return SRC_LIST.find(x => fold(x).includes('khong ro')) || 'Không rõ nguồn';
    if (/\bvt\b|vat tu|vật tư/.test(f)) return SRC_LIST.find(x => fold(x).includes('vat tu')) || 'Vật tư';
    return fallback;
  }

  function normalizeSource(val, fallback = CFG.defaultSource || DEFAULT_SOURCE) {
    if (val === undefined || val === null || String(val).trim() === '') return fallback;
    const raw = String(val).trim();
    const exact = SRC_LIST.find(x => x.toLowerCase() === raw.toLowerCase());
    return exact || inferSourceFromRow(raw, fallback);
  }

  function normalizeStatus(val) {
    if (val === undefined || val === null || String(val).trim() === '') return '';
    const raw = String(val).trim();
    const upper = raw.toUpperCase();
    if (upper === 'BBBG') return 'BBBG';
    if (upper === 'PXK') return 'PXK';
    const folded = fold(raw);
    if (folded === 'tot') return 'Tốt';
    if (folded === 'hong') return 'Hỏng';
    return raw;
  }

  let uidN = 0;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + (uidN++).toString(36);

  function extractExplicitSource(r, v) {
    const candidates = [r && r.src, r && r.nguon, r && r.source, v && v[0]];
    for (const c of candidates) {
      if (c !== undefined && c !== null && String(c).trim() !== '') {
        const raw = String(c).trim();
        const exact = SRC_LIST.find(opt => fold(opt) === fold(raw));
        if (exact) return exact;
      }
    }
    return '';
  }

  function extractExplicitStatus(r, v) {
    const candidates = [r && r.status, r && r.trangThai, v && v[7]];
    for (const c of candidates) {
      if (c !== undefined && c !== null && String(c).trim() !== '') return normalizeStatus(c);
    }
    return '';
  }

  function normalizeRow(row, index, defaultSrc = DEFAULT_SOURCE, oldCols = null, sheetId = '') {
    const r = row && typeof row === 'object' ? row : {};
    const v = Array.isArray(r.v) ? r.v.slice() : [];
    const fallbackSrc = normalizeSource(defaultSrc, DEFAULT_SOURCE);
    const hasSrcFirst = v.length >= 7 && SRC_LIST.some(opt => fold(opt) === fold(v[0]));

    let src, stt, tenVT, serial, maVT, partNo, ghiChu, trangThai;
    if (hasSrcFirst) {
      const explicitSrc = extractExplicitSource(r, v);
      src = explicitSrc || normalizeSource(v[0], fallbackSrc);
      stt = String(v[1] ?? (index + 1));
      tenVT = String(v[2] ?? '');
      serial = String(v[3] ?? '');
      maVT = String(v[4] ?? '');
      partNo = String(v[5] ?? '');
      ghiChu = String(v[6] ?? '');
      trangThai = extractExplicitStatus(r, v);
    } else if (Array.isArray(oldCols) && oldCols.length > 0) {
      const idxOf = re => oldCols.findIndex(c => re.test(fold(c)));
      const iStt = idxOf(/^stt$/);
      const iMa = idxOf(/ma vt|ma vat tu|^ma$|ma card/);
      const iTen = idxOf(/^ten|hien vat|thiet bi|vat tu/);
      const iSer = idxOf(/serial|s\/n/);
      const iPart = idxOf(/part|pasnumber/);
      const iNote = idxOf(/ghi chu|tinh trang|nhap kho/);
      const iStatus = idxOf(/trang thai|bbbg|pxk|tot|hong/);

      stt = String((iStt >= 0 ? v[iStt] : v[0]) ?? (index + 1));
      tenVT = String((iTen >= 0 ? v[iTen] : v[2]) ?? '');
      serial = String((iSer >= 0 ? v[iSer] : v[3]) ?? '');
      maVT = String((iMa >= 0 ? v[iMa] : v[1]) ?? '');
      partNo = String((iPart >= 0 ? v[iPart] : v[4]) ?? '');
      trangThai = extractExplicitStatus(r, v) || normalizeStatus(iStatus >= 0 ? v[iStatus] : '');

      const extraNotes = [];
      if (iNote >= 0 && v[iNote]) extraNotes.push(String(v[iNote]).trim());
      for (let k = 0; k < v.length; k++) {
        if ([iStt, iMa, iTen, iSer, iPart, iNote, iStatus].includes(k)) continue;
        const cell = String(v[k] ?? '').trim();
        if (cell) extraNotes.push(cell);
      }
      ghiChu = extraNotes.join(' | ');
      const explicitSrc = extractExplicitSource(r, v);
      if (explicitSrc) {
        src = explicitSrc;
      } else {
        const rowContext = `${tenVT} ${ghiChu} ${sheetId === 'vt-do-kiem' ? 'do kiem' : ''} ${sheetId === 'khong-ro-ng' ? 'khong ro' : ''}`;
        src = inferSourceFromRow(rowContext, fallbackSrc);
      }
    } else {
      stt = String(v[0] ?? (index + 1));
      tenVT = String(v[2] ?? '');
      serial = String(v[3] ?? '');
      maVT = String(v[1] ?? '');
      partNo = String(v[4] ?? '');
      ghiChu = String(v[5] ?? '');
      trangThai = extractExplicitStatus(r, v);
      const explicitSrc = extractExplicitSource(r, v);
      src = explicitSrc || inferSourceFromRow(`${tenVT} ${ghiChu}`, fallbackSrc);
    }

    const explicitFolder = r.folderId || r.destNodeId || '';
    const resolvedFolderId = explicitFolder || sheetId || '';
    const finalVec = [src, stt, tenVT, serial, maVT, partNo, ghiChu, trangThai];
    return Object.assign({}, r, {
      folderId: resolvedFolderId,
      _manualMoved: !!(r._manualMoved || explicitFolder),
      src,
      status: trangThai,
      trangThai,
      v: finalVec
    });
  }

  function canonicalFolderKey(node) {
    if (!node || typeof node !== 'object') return '';
    const idNorm = fold(node.id).replace(/[^a-z0-9]/g, '');
    const lblNorm = fold(node.label).replace(/[^a-z0-9]/g, '');
    if (node.id === 'tai-san-co-dinh' || lblNorm === 'taisancodinh' || lblNorm === 'tscd') {
      return 'canon:tai-san-co-dinh';
    }
    if (node.id === 'cong-cu-dung-cu' || lblNorm === 'congcudungcu' || lblNorm === 'ccdc') {
      return 'canon:cong-cu-dung-cu';
    }
    if (idNorm === 'mx960' || lblNorm === 'mx960') return 'canon:mx960';
    if (idNorm === 'mx2000' || lblNorm === 'mx2000') return 'canon:mx2000';
    if (idNorm === 'mx2008' || lblNorm === 'mx2008') return 'canon:mx2008';
    if (idNorm === 'thietbiipkhac' || lblNorm === 'thietbiipkhac') return 'canon:thiet-bi-ip-khac';
    if (idNorm === 'modulexspsfp' || idNorm === 'modulexspsfpcaloat' || lblNorm.includes('modulexspsfp')) {
      return 'canon:module-xsp-sfp';
    }
    return '';
  }

  function dedupeSiblingNodes(nodes = []) {
    const seenIds = new Set();
    const seenCanon = new Set();
    const out = [];

    for (const raw of (Array.isArray(nodes) ? nodes : [])) {
      if (!raw || typeof raw !== 'object') continue;
      const canon = canonicalFolderKey(raw);
      if (raw.id && seenIds.has(raw.id)) continue;
      if (canon && seenCanon.has(canon)) continue;
      if (raw.id) seenIds.add(raw.id);
      if (canon) seenCanon.add(canon);

      const copy = Object.assign({}, raw, {
        children: Array.isArray(raw.children) ? dedupeSiblingNodes(raw.children) : []
      });
      if (canon === 'canon:tai-san-co-dinh') copy.id = 'tai-san-co-dinh';
      if (canon === 'canon:cong-cu-dung-cu') copy.id = 'cong-cu-dung-cu';
      if (canon === 'canon:mx960') { copy.id = 'mx960'; copy.label = copy.label || 'MX960'; }
      if (canon === 'canon:mx2000') { copy.id = 'mx2000'; copy.label = copy.label || 'MX2000'; }
      if (canon === 'canon:mx2008') { copy.id = 'mx2008'; copy.label = copy.label || 'MX2008'; }
      if (canon === 'canon:thiet-bi-ip-khac') { copy.id = 'thiet-bi-ip-khac'; copy.label = copy.label || 'Thiết bị IP khác'; }
      if (canon === 'canon:module-xsp-sfp') { copy.id = 'module-xsp-sfp'; copy.label = copy.label || 'Module / XSP / SFP các loại'; }
      out.push(copy);
    }
    return out;
  }

  function collectTreeCanonKeys(nodes = [], acc = new Set()) {
    for (const n of (Array.isArray(nodes) ? nodes : [])) {
      if (!n) continue;
      const c = canonicalFolderKey(n);
      if (c) acc.add(c);
      if (Array.isArray(n.children)) collectTreeCanonKeys(n.children, acc);
    }
    return acc;
  }

  function ensureRequiredSubfolders(nodes = []) {
    const fixedAssetChildren = [
      {
        id: 'tai-san-co-dinh',
        label: 'Tài sản cố định',
        icon: '📄',
        matchKeywords: ['tài sản cố định', 'tai san co dinh', 'tscd', 'ts cố định', 'ts co dinh']
      },
      {
        id: 'cong-cu-dung-cu',
        label: 'Công cụ dụng cụ',
        icon: '📄',
        matchKeywords: ['công cụ dụng cụ', 'cong cu dung cu', 'ccdc', 'công cụ', 'dụng cụ']
      }
    ];

    const fixedIpChildren = [
      {
        id: 'mx2008',
        label: 'MX2008',
        icon: '📄',
        matchKeywords: ['mx2008', 'mx-2008', 'mx 2008']
      },
      {
        id: 'thiet-bi-ip-khac',
        label: 'Thiết bị IP khác',
        icon: '📄',
        matchKeywords: ['thiet bi ip khac', 'thiết bị ip khác', 'ip khac', 'ip khác', 'asr9010', 'asr 9010', 'ne40e', 'router', 'switch']
      }
    ];

    const fixedModuleNode = {
      id: 'module-xsp-sfp',
      label: 'Module / XSP / SFP các loại',
      icon: '🔌',
      allowCreate: true,
      matchKeywords: ['module', 'xsp', 'sfp', 'qsfp', 'xfp', 'transceiver']
    };

    const mergeRequired = (existingChildren, requiredList) => {
      const merged = [];
      const usedIds = new Set();
      const usedCanon = new Set();
      for (const ch of existingChildren) {
        const canon = canonicalFolderKey(ch);
        if (ch && ch.id && usedIds.has(ch.id)) continue;
        if (canon && usedCanon.has(canon)) continue;
        if (ch && ch.id) usedIds.add(ch.id);
        if (canon) usedCanon.add(canon);
        merged.push(ch);
      }
      for (const req of requiredList) {
        const canon = canonicalFolderKey(req);
        if (!usedIds.has(req.id) && (!canon || !usedCanon.has(canon))) {
          usedIds.add(req.id);
          if (canon) usedCanon.add(canon);
          merged.push(req);
        }
      }
      return dedupeSiblingNodes(merged);
    };

    return dedupeSiblingNodes(nodes).map(node => {
      if (!node || typeof node !== 'object') return node;
      let nextChildren = Array.isArray(node.children) ? ensureRequiredSubfolders(node.children) : [];
      if (node.id === 'tai-san') {
        nextChildren = mergeRequired(nextChildren, fixedAssetChildren);
        return Object.assign({}, node, { allowCreate: true, children: nextChildren });
      }
      if (node.id === 'thiet-bi-ip') {
        nextChildren = mergeRequired(nextChildren, fixedIpChildren);
        return Object.assign({}, node, { allowCreate: true, children: nextChildren });
      }
      if (node.id === 'truyen-dan-thiet-bi') {
        nextChildren = mergeRequired(nextChildren, [fixedModuleNode]);
        return Object.assign({}, node, { allowCreate: true, children: nextChildren });
      }
      return Object.assign({}, node, { children: nextChildren });
    });
  }

  function buildSingleTransferRoot() {
    return {
      id: TRANSFER_FOLDER_ID,
      label: TRANSFER_FOLDER_LABEL,
      icon: '🚚',
      isDynamicGroup: true,
      allowCreate: false,
      children: [],
      matchKeywords: ['vt-ts dieu chuyen', 'bbbg', 'pxk', 'ban giao']
    };
  }

  function stripTransferFolderDeep(nodes = []) {
    return (Array.isArray(nodes) ? nodes : [])
      .filter(n => n && n.id !== TRANSFER_FOLDER_ID)
      .map(n => Object.assign({}, n, {
        children: Array.isArray(n.children) ? stripTransferFolderDeep(n.children) : []
      }));
  }

  function insertTransferNextToAsset(nodes = []) {
    const cleaned = ensureRequiredSubfolders(stripTransferFolderDeep(nodes));
    const transferNode = buildSingleTransferRoot();
    const assetIdx = cleaned.findIndex(n => n && (n.id === 'tai-san' || fold(n.label).includes('tai san')));
    if (assetIdx >= 0) cleaned.splice(assetIdx + 1, 0, transferNode);
    else cleaned.push(transferNode);
    return dedupeSiblingNodes(cleaned);
  }

  CFG.treeMenu = insertTransferNextToAsset(CFG.treeMenu);

  function cloneTreeWithCustomFolders(nodes = [], customMap = {}, deletedMap = {}) {
    const baseCanon = collectTreeCanonKeys(nodes);
    const seenCustomCanon = new Set();

    const mapped = (Array.isArray(nodes) ? nodes : []).map(node => {
      if (node.id === TRANSFER_FOLDER_ID) return buildSingleTransferRoot();
      const children = Array.isArray(node.children)
        ? cloneTreeWithCustomFolders(node.children, customMap, deletedMap)
            .filter(ch => !(deletedMap && deletedMap[ch.id] && isDeletableFolderId(ch.id, customMap)))
        : [];
      const extra = Array.isArray(customMap[node.id])
        ? customMap[node.id].filter(x => {
            if (!x || x.id === TRANSFER_FOLDER_ID) return false;
            if (deletedMap && deletedMap[x.id]) return false;
            const canon = canonicalFolderKey(x);
            if (canon && baseCanon.has(canon)) return false;
            if (canon && seenCustomCanon.has(canon)) return false;
            if (canon) seenCustomCanon.add(canon);
            return true;
          })
        : [];
      return Object.assign({}, node, { children: dedupeSiblingNodes([...children, ...extra]) });
    });
    return insertTransferNextToAsset(mapped);
  }

  function isDeletableFolderId(nodeId, customMap = {}) {
    if (!nodeId || nodeId === TRANSFER_FOLDER_ID || nodeId === 'tai-san-co-dinh' || nodeId === 'cong-cu-dung-cu') {
      return false;
    }
    return Object.values(customMap || {}).some(arr => Array.isArray(arr) && arr.some(x => x && x.id === nodeId));
  }

  function flattenTree(nodes = [], parentId = null, ancestors = []) {
    const out = [];
    for (const node of nodes) {
      const pathNodes = [...ancestors, node];
      out.push({ node, parentId, ancestors, pathNodes });
      if (Array.isArray(node.children) && node.children.length) {
        out.push(...flattenTree(node.children, node.id, pathNodes));
      }
    }
    return out;
  }

  let customFoldersByParent = {};
  let deletedFolders = {};
  let activeTree = [];
  let flatNodes = [];
  let nodeById = new Map();

  function rebuildTreeIndex() {
    const sourceTree = (Array.isArray(window.APP_CONFIG?.treeMenu) && window.APP_CONFIG.treeMenu.length)
      ? window.APP_CONFIG.treeMenu
      : (CFG.treeMenu && CFG.treeMenu.length ? CFG.treeMenu : DEFAULT_TREE_MENU);
    CFG.treeMenu = insertTransferNextToAsset(sourceTree);
    activeTree = cloneTreeWithCustomFolders(CFG.treeMenu, customFoldersByParent, deletedFolders);
    flatNodes = flattenTree(activeTree);
    nodeById = new Map(flatNodes.map(item => [item.node.id, item]));
  }

  rebuildTreeIndex();

  function isDeletableFolder(nodeId) {
    if (!nodeId || nodeId === TRANSFER_FOLDER_ID || nodeId === 'tai-san-co-dinh' || nodeId === 'cong-cu-dung-cu') {
      return false;
    }
    const entry = nodeById.get(nodeId);
    if (!entry || !entry.parentId) return false;
    const node = entry.node || {};
    if (node.isCustom || node.isDynamicGroup) return true;
    const parentArr = customFoldersByParent[entry.parentId];
    return Array.isArray(parentArr) && parentArr.some(x => x && x.id === nodeId);
  }

  function trashBtnAttr(extraClass = '', attrs = '', titleWhenActive = 'Xoá', titleWhenLocked = 'Bấm nút Chỉnh sửa để mở khoá xoá') {
    const title = V.edit ? titleWhenActive : titleWhenLocked;
    const style = V.edit ? 'opacity:1;cursor:pointer;filter:none;' : 'opacity:.35;cursor:not-allowed;filter:grayscale(100%);';
    return `class="${extraClass}" ${attrs} title="${esc(title)}" aria-disabled="${V.edit ? 'false' : 'true'}" style="${style}"`;
  }

  function resolveTargetNodeId(textOrId) {
    if (!textOrId) return null;
    const raw = String(textOrId).trim();
    if (nodeById.has(raw)) return raw;
    if (CFG.sheetRouteMap && CFG.sheetRouteMap[raw] && nodeById.has(CFG.sheetRouteMap[raw])) return CFG.sheetRouteMap[raw];
    const f = fold(raw);
    const compact = f.replace(/[^a-z0-9]/g, '');
    if (f === TRANSFER_FOLDER_ID || f === 'vt-ts dieu chuyen') return TRANSFER_FOLDER_ID;
    if (compact === 'taisancodinh' || compact === 'tscd') return nodeById.has('tai-san-co-dinh') ? 'tai-san-co-dinh' : null;
    if (compact === 'congcudungcu' || compact === 'ccdc') return nodeById.has('cong-cu-dung-cu') ? 'cong-cu-dung-cu' : null;
    if (compact === 'mx960' && nodeById.has('mx960')) return 'mx960';
    if (compact === 'mx2000' && nodeById.has('mx2000')) return 'mx2000';
    if (compact === 'mx2008' && nodeById.has('mx2008')) return 'mx2008';
    if (compact === 'thietbiipkhac' && nodeById.has('thiet-bi-ip-khac')) return 'thiet-bi-ip-khac';
    if ((compact.includes('modulexspsfp') || f.includes('module') || f.includes('sfp') || f.includes('xsp')) && nodeById.has('module-xsp-sfp')) {
      return 'module-xsp-sfp';
    }
    if (f === 'alcatel-1850-1830' || f === 'alcatel 1850/1830' || f === 'alcatel 1850 1830') {
      if (nodeById.has('alcatel-1850-1830')) return 'alcatel-1850-1830';
    }
    if (f === 'truyen-dan-khac' || f === 'truyen dan khac') {
      if (nodeById.has('truyen-dan-khac')) return 'truyen-dan-khac';
    }
    if (CFG.blockRouteMap) {
      for (const [k, targetId] of Object.entries(CFG.blockRouteMap)) {
        if ((f === fold(k) || f.includes(fold(k))) && nodeById.has(targetId)) return targetId;
      }
    }
    for (const item of flatNodes) {
      const n = item.node;
      if (fold(n.label) === f) return n.id;
      if (Array.isArray(n.matchKeywords) && n.matchKeywords.some(kw => fold(kw) === f)) return n.id;
    }
    return null;
  }

  function classifyRowTarget(sheetId, blockTitle, rowNorm, fallbackNodeId) {
    const explicitFolderId = rowNorm && rowNorm.folderId ? String(rowNorm.folderId).trim() : '';
    if (explicitFolderId && nodeById.has(explicitFolderId)) {
      if (rowNorm._manualMoved) return explicitFolderId;
      const expEntry = nodeById.get(explicitFolderId);
      if (expEntry && expEntry.node && (
        expEntry.node.isCustom ||
        ['alcatel-1850-1830', 'truyen-dan-khac', 'tai-san-co-dinh', 'cong-cu-dung-cu', 'mx960', 'mx2000', 'mx2008', 'thiet-bi-ip-khac', 'module-xsp-sfp'].includes(explicitFolderId)
      )) {
        return explicitFolderId;
      }
    }

    if (fallbackNodeId && nodeById.has(fallbackNodeId)) {
      const fbEntry = nodeById.get(fallbackNodeId);
      if (fbEntry && fbEntry.node && (
        fbEntry.node.isCustom ||
        ['alcatel-1850-1830', 'truyen-dan-khac', 'tai-san-co-dinh', 'cong-cu-dung-cu', 'mx960', 'mx2000', 'mx2008', 'thiet-bi-ip-khac', 'module-xsp-sfp'].includes(fallbackNodeId)
      )) {
        return fallbackNodeId;
      }
    }

    if (sheetId === TRANSFER_FOLDER_ID) return TRANSFER_FOLDER_ID;
    const bt = fold(blockTitle);
    const v = rowNorm.v || [];
    const blob = fold(`${blockTitle} ${v[2] || ''} ${v[3] || ''} ${v[4] || ''} ${v[5] || ''} ${v[6] || ''} ${v[7] || ''}`);

    if (bt === 'vt-ts dieu chuyen') return TRANSFER_FOLDER_ID;
    if (bt.includes('tai san co dinh') || bt === 'tscd') return 'tai-san-co-dinh';
    if (bt.includes('cong cu dung cu') || bt === 'ccdc') return 'cong-cu-dung-cu';
    if ((bt.includes('mx2008') || bt.includes('mx-2008')) && nodeById.has('mx2008')) return 'mx2008';
    if ((bt.includes('mx960') || bt.includes('mx-960')) && nodeById.has('mx960')) return 'mx960';
    if ((bt.includes('mx2000') || bt.includes('mx-2000')) && nodeById.has('mx2000')) return 'mx2000';
    if ((bt.includes('thiet bi ip khac') || bt === 'ip khac') && nodeById.has('thiet-bi-ip-khac')) return 'thiet-bi-ip-khac';
    if ((bt.includes('module') || bt.includes('xsp') || bt.includes('sfp')) && nodeById.has('module-xsp-sfp')) return 'module-xsp-sfp';
    if (bt.includes('alcatel') || bt.includes('1850') || bt.includes('1830') || bt.includes('1660') || bt.includes('1662')) {
      const hitAlcatel = flatNodes.find(e => e.node.id === 'alcatel-1850-1830' || fold(e.node.label).includes('alcatel'));
      if (hitAlcatel) return hitAlcatel.node.id;
    }
    if (bt.includes('truyen dan khac')) {
      const hitOther = flatNodes.find(e => e.node.id === 'truyen-dan-khac' || fold(e.node.label).includes('truyen dan khac'));
      if (hitOther) return hitOther.node.id;
    }
    if (bt === 'xtc10') return 'xtc10';
    if (bt === 'mtc9') return 'mtc9';
    if (bt === 'otc9') return 'otc9';
    if (bt.includes('5430') || bt.includes('6500t')) return 'ciena-5430';
    if (bt.includes('ome')) return 'ciena-ome';
    if (bt === 'bb' || bt.includes('ciena bb')) return 'ciena-bb';
    if (bt.includes('nokia')) return 'nokia-bb';
    if (bt.includes('hw6800') || bt.includes('hw 6800')) return 'hw-6800';
    if (bt.includes('hw8800') || bt.includes('hw 8800')) return 'hw-8800';
    if (bt.includes('hw7500') || bt.includes('hw 7500')) return 'hw-7500';
    if (bt.includes('hw3500') || bt.includes('hw 3500')) return 'hw-3500';
    if (bt.includes('hw3900') || bt.includes('hw 3900')) return 'hw-3900';
    if (bt.includes('mhl3000') || bt.includes('oms3255') || bt.includes('ericson') || bt.includes('ericsson') || bt.includes('ribbon')) return 'ribbon-ericson';
    if (bt.includes('vt do kiem')) return 'vat-tu-do-luong';
    if (bt.includes('khong ro')) return 'vat-tu-khong-ro-nguon-goc';

    if (blob.includes('tai san co dinh') || blob.includes('tscd')) return 'tai-san-co-dinh';
    if (blob.includes('cong cu dung cu') || blob.includes('ccdc')) return 'cong-cu-dung-cu';
    if (blob.includes('sfp') || blob.includes('xsp') || blob.includes('qsfp') || blob.includes('xfp')) return 'module-xsp-sfp';
    if (blob.includes('mx2008') || blob.includes('mx-2008')) return 'mx2008';
    if (blob.includes('xtc-10') || blob.includes('xtc10')) return 'xtc10';
    if (blob.includes('mtc-9') || blob.includes('mtc9')) return 'mtc9';
    if (blob.includes('otc-') || blob.includes('otc9')) return 'otc9';
    if (blob.includes('5430') || blob.includes('6500')) return 'ciena-5430';
    if (blob.includes('ome')) return 'ciena-ome';
    if (blob.includes('nokia') || blob.includes('bb1') || blob.includes('3kc')) return 'nokia-bb';
    if (blob.includes('6800') || blob.includes('pss16') || blob.includes('pss-16') || blob.includes('pss_64') || blob.includes('pss-64')) {
      return blob.includes('8800') ? 'hw-8800' : 'hw-6800';
    }
    if (blob.includes('8800') || blob.includes('osn8800')) return 'hw-8800';
    if (blob.includes('7500')) return 'hw-7500';
    if (blob.includes('3500')) return 'hw-3500';
    if (blob.includes('3900')) return 'hw-3900';
    if (blob.includes('ericson') || blob.includes('ericsson') || blob.includes('ribbon') || blob.includes('3255') || blob.includes('mhl3000')) {
      return 'ribbon-ericson';
    }
    if (blob.includes('alcatel') || blob.includes('1850') || blob.includes('1830')) {
      return nodeById.has('alcatel-1850-1830') ? 'alcatel-1850-1830' : 'vat-tu-khong-ro-nguon-goc';
    }
    if (blob.includes('vsat') || blob.includes('skyedge') || blob.includes('lnb') || blob.includes('buc') || blob.includes('soundwin')) return 'thiet-bi-vsat';
    if (blob.includes('radio') || blob.includes('rrus') || blob.includes('baseband') || blob.includes('vo tuyen')) return 'thiet-bi-vo-tuyen';
    if (blob.includes('asr9010') || blob.includes('asr 9010') || blob.includes('mx2000') || blob.includes('mx960') || blob.includes('ne40e') || blob.includes('a9k-') || blob.includes('a99-') || blob.includes('router') || blob.includes('switch')) {
      return 'thiet-bi-ip-khac';
    }
    if (blob.includes('ko ro nguon') || blob.includes('khong ro nguon')) return 'vat-tu-khong-ro-nguon-goc';

    if (fallbackNodeId && nodeById.has(fallbackNodeId)) return fallbackNodeId;
    if (explicitFolderId && nodeById.has(explicitFolderId)) return explicitFolderId;
    if (sheetId === 'trang-tinh14') return 'vat-tu-sua-chua';
    if (sheetId === 'vt-do-kiem') return 'vat-tu-do-luong';
    if (sheetId === 'khong-ro-ng' || sheetId === 'hang-ton-kho' || sheetId === 'ton-kho-xvt-26-10-2026') return 'vat-tu-khong-ro-nguon-goc';
    if (rowNorm.src === 'Tài sản') return 'tai-san';
    return 'vat-tu-khong-ro-nguon-goc';
  }

  function dedupeRowArray(rows, cols, sheetId, seenSet = new Set()) {
    const out = [];
    (Array.isArray(rows) ? rows : []).forEach((r, idx) => {
      const norm = normalizeRow(r, out.length, CFG.defaultSource, cols, sheetId);
      const key = norm.i || `${sheetId}:row:${idx + 1}`;
      if (seenSet.has(key)) return;
      seenSet.add(key);
      norm.i = key;
      norm.folderId = norm.folderId || sheetId || '';
      norm.r = out.length + 1;
      norm.v[1] = String(out.length + 1);
      out.push(norm);
    });
    return out;
  }

  function buildSheetsFromStore(storeMap) {
    return flatNodes.map((entry, idx) => {
      const n = entry.node;
      const rows = dedupeRowArray(storeMap[n.id], STANDARD_COLS, n.id);
      return {
        id: n.id,
        name: CFG.sheetLabels[n.id] || n.label,
        categoryId: n.id,
        group: n.defaultGroup != null ? n.defaultGroup : (entry.parentId ? 0 : idx),
        blocks: [{ title: n.label, hr: 1, ord: 0, cols: STANDARD_COLS.slice(), rows }]
      };
    });
  }

  function mergeRowWithLocalOverrides(norm, localRowById) {
    if (!norm || !norm.i || !localRowById || !localRowById.has(norm.i)) return norm;
    const prev = localRowById.get(norm.i);
    if (!prev) return norm;

    const prevTime = Number(prev.ut || 0);
    const nextTime = Number(norm.ut || 0);
    const keepLocalFields = ST.dirty || (prevTime > 0 && prevTime >= nextTime);

    if (keepLocalFields) {
      const prevSrc = extractExplicitSource(prev, prev.v);
      const prevStatus = extractExplicitStatus(prev, prev.v);
      const mergedSrc = prevSrc || norm.src;
      const mergedStatus = (prevStatus !== undefined && prevStatus !== null) ? prevStatus : norm.status;
      norm.src = mergedSrc;
      norm.status = mergedStatus;
      norm.trangThai = mergedStatus;
      if (!Array.isArray(norm.v)) norm.v = [mergedSrc, String(norm.r || 1), '', '', '', '', '', mergedStatus];
      norm.v[0] = mergedSrc;
      norm.v[7] = mergedStatus;
      if (prev.folderId && prev._manualMoved) {
        norm.folderId = prev.folderId;
        norm._manualMoved = true;
      }
      if (prevTime > nextTime) norm.ut = prevTime;
    }
    return norm;
  }

  function buildStoreFromSheets(sheets, preserveMap = null) {
    const store = {};
    for (const item of flatNodes) store[item.node.id] = [];
    const seenGlobal = new Set();

    const localRowById = new Map();
    if (preserveMap && typeof preserveMap === 'object') {
      for (const arr of Object.values(preserveMap)) {
        if (!Array.isArray(arr)) continue;
        for (const r of arr) {
          if (r && r.i) localRowById.set(r.i, r);
        }
      }
    }

    if (Array.isArray(sheets)) {
      for (const sh of sheets) {
        if (!sh) continue;
        const shTarget = resolveTargetNodeId(sh.id) || resolveTargetNodeId(sh.name);
        for (const blk of (Array.isArray(sh.blocks) ? sh.blocks : [])) {
          if (!blk) continue;
          const blkTarget = resolveTargetNodeId(blk.title) || shTarget;
          (Array.isArray(blk.rows) ? blk.rows : []).forEach((r, idx) => {
            let norm = normalizeRow(r, idx, CFG.defaultSource, blk.cols, shTarget || sh.id);
            norm = mergeRowWithLocalOverrides(norm, localRowById);
            const destId = classifyRowTarget(sh.id, blk.title, norm, blkTarget);
            if (!store[destId]) store[destId] = [];
            const key = norm.i || `${destId}:${idx}:${fold(norm.v.slice(2, 7).join('|'))}`;
            if (seenGlobal.has(key)) return;
            seenGlobal.add(key);
            norm.i = key;
            norm.folderId = destId;
            norm.r = store[destId].length + 1;
            norm.v[1] = String(norm.r);
            store[destId].push(norm);
          });
        }
      }
    }

    if (preserveMap && typeof preserveMap === 'object') {
      for (const [folderId, arr] of Object.entries(preserveMap)) {
        const resolvedId = nodeById.has(folderId) ? folderId : resolveTargetNodeId(folderId);
        if (!resolvedId || !Array.isArray(arr) || !arr.length) continue;
        if (!Array.isArray(store[resolvedId])) store[resolvedId] = [];
        for (const r of arr) {
          const norm = normalizeRow(r, store[resolvedId].length, CFG.defaultSource, STANDARD_COLS, resolvedId);
          if (!seenGlobal.has(norm.i)) {
            seenGlobal.add(norm.i);
            norm.folderId = resolvedId;
            norm._manualMoved = true;
            norm.r = store[resolvedId].length + 1;
            norm.v[1] = String(norm.r);
            store[resolvedId].push(norm);
          }
        }
      }
    }

    return store;
  }

  let DATA = { meta: { source: 'LAB', generated: '', version: '' }, sheets: [] };
  let storeData = {};
  const ST = { sheets: [], slips: { xuat: [], nhap: [] }, customFolders: {}, deletedFolders: {}, dirty: false, updatedAt: 0 };
  const V = {
    route: { page: 'overview', id: null },
    activeId: (flatNodes[0] && flatNodes[0].node.id) || null,
    edit: false,
    query: '',
    folderQuery: '',
    sourceFilter: 'ALL',
    treeCollapsed: {}
  };

  function getExternalBaseline() {
    if (window.APP_DATA && Array.isArray(window.APP_DATA.sheets) && window.APP_DATA.sheets.length) return window.APP_DATA;
    if (window.LAB_DATA && Array.isArray(window.LAB_DATA.sheets) && window.LAB_DATA.sheets.length) return window.LAB_DATA;
    return window.APP_DATA || window.LAB_DATA || null;
  }

  function getCurrentFolderQuery() {
    return (V.folderQuery && V.folderQuery.trim()) ? V.folderQuery : (V.query || '');
  }

  function getActiveSearchQuery() {
    return V.route.page === 'sheet' ? getCurrentFolderQuery() : (V.query || '');
  }

  function syncSearchInputs() {
    const gq = $('#gq');
    const gqClear = $('#gqClear');
    const q = V.route.page === 'sheet' ? (V.folderQuery || '') : (V.query || '');
    if (gq) {
      if (gq.value !== q) gq.value = q;
      gq.placeholder = V.route.page === 'sheet' ? 'Tìm trong thư mục này…' : 'Tìm tất cả vật tư, serial, part number…';
    }
    if (gqClear) gqClear.hidden = !q;
  }

  function syncPublicHandles() {
    window.APP_DATA = DATA;
    if (window.LabApp) {
      window.LabApp.DATA = DATA;
      window.LabApp.ST = ST;
      window.LabApp.V = V;
    }
  }

  function initCollapsedState(collapseAll = true) {
    const next = {};
    for (const entry of flatNodes) {
      const n = entry.node;
      if (((Array.isArray(n.children) && n.children.length > 0) || n.allowCreate) && collapseAll) {
        next[n.id] = true;
      }
    }
    V.treeCollapsed = next;
  }

  function expandAncestorsOf(nodeId) {
    const entry = nodeById.get(nodeId);
    if (!entry) return;
    entry.ancestors.forEach(anc => { delete V.treeCollapsed[anc.id]; });
  }

  function syncSTFromStore() {
    rebuildTreeIndex();
    ST.customFolders = clone(customFoldersByParent);
    ST.deletedFolders = clone(deletedFolders);
    ST.sheets = buildSheetsFromStore(storeData);
    syncPublicHandles();
  }

  function ensureIds(sheets) {
    if (!Array.isArray(sheets)) return;
    const seen = new Set();
    sheets.forEach(s => Array.isArray(s.blocks) && s.blocks.forEach((b, bi) => {
      if (!Array.isArray(b.cols) || !b.cols.length) b.cols = STANDARD_COLS.slice();
      b.rows = dedupeRowArray(b.rows, b.cols, s.id, seen);
      b.rows.forEach(r => { if (!r.i) r.i = r.r ? `${s.id}:${bi}:${r.r}` : 'u' + uid(); });
    }));
  }

  function syncStoreFromST() {
    const prevMap = clone(storeData);
    if (ST && ST.customFolders && typeof ST.customFolders === 'object') customFoldersByParent = clone(ST.customFolders);
    if (ST && ST.deletedFolders && typeof ST.deletedFolders === 'object') deletedFolders = clone(ST.deletedFolders);
    rebuildTreeIndex();
    ensureIds(ST.sheets || []);
    storeData = buildStoreFromSheets(ST.sheets || [], prevMap);
    ST.sheets = buildSheetsFromStore(storeData);
    syncPublicHandles();
  }

  function hydrateFromBaseline(preserveCollapsed = true) {
    customFoldersByParent = {};
    deletedFolders = {};
    rebuildTreeIndex();
    if (!preserveCollapsed) initCollapsedState(true);
    const rawSheets = (DATA && Array.isArray(DATA.sheets)) ? clone(DATA.sheets) : [];
    ensureIds(rawSheets);
    storeData = buildStoreFromSheets(rawSheets);
    ST.slips = { xuat: [], nhap: [] };
    ST.customFolders = {};
    ST.deletedFolders = {};
    ST.dirty = false;
    ST.updatedAt = Date.now();
    syncSTFromStore();
  }

  function loadState() {
    const ext = getExternalBaseline();
    if (ext) DATA = ext;

    try {
      const saved = JSON.parse(localStorage.getItem(LS('state')) || 'null');
      if (saved && Array.isArray(saved.sheets)) {
        customFoldersByParent = (saved.customFolders && typeof saved.customFolders === 'object')
          ? clone(saved.customFolders)
          : ((saved.slips && saved.slips._customFolders && typeof saved.slips._customFolders === 'object')
            ? clone(saved.slips._customFolders)
            : {});
        deletedFolders = (saved.deletedFolders && typeof saved.deletedFolders === 'object') ? clone(saved.deletedFolders) : {};
        rebuildTreeIndex();
        initCollapsedState(true);
        ensureIds(saved.sheets);
        storeData = buildStoreFromSheets(saved.sheets);
        ST.slips = saved.slips && typeof saved.slips === 'object'
          ? Object.assign({ xuat: [], nhap: [] }, clone(saved.slips))
          : { xuat: [], nhap: [] };
        ST.dirty = !!saved.dirty;
        ST.updatedAt = Number(saved.updatedAt || Date.now());
        syncSTFromStore();
        return;
      }
    } catch (_) {}

    initCollapsedState(true);
    hydrateFromBaseline(true);
  }

  function saveLocal() {
    syncSTFromStore();
    ST.updatedAt = ST.updatedAt || Date.now();
    try {
      localStorage.setItem(LS('state'), JSON.stringify({
        ver: (DATA && DATA.meta && DATA.meta.version) || '',
        customFolders: customFoldersByParent,
        deletedFolders: deletedFolders,
        sheets: ST.sheets,
        slips: ST.slips,
        dirty: ST.dirty,
        updatedAt: ST.updatedAt
      }));
    } catch (_) {
      toast('⚠ Không lưu được vào trình duyệt.', 4000);
    }
  }

  function triggerCloudPush() {
    const s = window.Sync;
    if (!s) return;
    if (typeof s.schedule === 'function') s.schedule(200);
    else if (typeof s.push === 'function') s.push();
    else if (typeof s.save === 'function') s.save();
    else if (typeof s.syncNow === 'function') s.syncNow();
  }

  function triggerCloudPull() {
    const s = window.Sync;
    if (!s) return;
    try {
      if (typeof s.pull === 'function') {
        const res = s.pull();
        if (res && typeof res.then === 'function') res.then(d => { if (d) refreshFromSync(d); }).catch(() => {});
      } else if (typeof s.fetch === 'function') {
        const res = s.fetch();
        if (res && typeof res.then === 'function') res.then(d => { if (d) refreshFromSync(d); }).catch(() => {});
      } else if (typeof s.syncNow === 'function') {
        s.syncNow();
      }
    } catch (_) {}
  }

  function persist() {
    ST.dirty = true;
    ST.updatedAt = Date.now();
    const d = $('#dirty');
    if (d) d.hidden = false;
    saveLocal();
    triggerCloudPush();
  }

  function resetToBaseline() {
    const ext = getExternalBaseline();
    if (ext) DATA = ext;
    localStorage.removeItem(LS('state'));
    hydrateFromBaseline(false);
    const d = $('#dirty');
    if (d) d.hidden = true;
    saveLocal();
    triggerCloudPush();
  }

  const sheetById = id => (ST && ST.sheets ? ST.sheets.find(s => s.id === id) : null);
  const labelOf = s => (s ? (CFG.sheetLabels[s.id] || s.name || s.id) : '');
  const isStock = () => true;
  const stockRows = b => (b && b.rows) || [];
  const touch = r => { if (r) r.ut = Date.now(); };

  function setRowField(rowObj, idx, colIdx, val) {
    if (!rowObj) return;
    const curSrc = extractExplicitSource(rowObj, rowObj.v) || normalizeSource(rowObj.src, CFG.defaultSource);
    const curStatus = extractExplicitStatus(rowObj, rowObj.v);
    if (!Array.isArray(rowObj.v) || rowObj.v.length < 8) {
      const baseV = Array.isArray(rowObj.v) ? rowObj.v.slice() : [];
      rowObj.v = [
        curSrc,
        String(baseV[1] ?? (idx + 1)),
        String(baseV[2] ?? ''),
        String(baseV[3] ?? ''),
        String(baseV[4] ?? ''),
        String(baseV[5] ?? ''),
        String(baseV[6] ?? ''),
        curStatus
      ];
    }

    if (colIdx === 0) {
      const normSrc = normalizeSource(val, CFG.defaultSource);
      rowObj.src = normSrc;
      rowObj.v[0] = normSrc;
    } else if (colIdx === 7) {
      const normSt = normalizeStatus(val);
      rowObj.status = normSt;
      rowObj.trangThai = normSt;
      rowObj.v[7] = normSt;
    } else {
      rowObj.v[colIdx] = val == null ? '' : String(val);
    }

    if (!rowObj.src) rowObj.src = normalizeSource(rowObj.v[0], CFG.defaultSource);
    const syncedSt = normalizeStatus(rowObj.status !== undefined ? rowObj.status : rowObj.v[7]);
    rowObj.status = syncedSt;
    rowObj.trangThai = syncedSt;
    rowObj.v[7] = syncedSt;
    touch(rowObj);
  }

  function getRowsForNode(nodeId) {
    if (!nodeId) return [];
    if (!Array.isArray(storeData[nodeId])) storeData[nodeId] = [];
    return storeData[nodeId];
  }

  function countNodeRowsDeep(node) {
    if (!node) return 0;
    let total = getRowsForNode(node.id).length;
    if (Array.isArray(node.children)) {
      for (const ch of node.children) total += countNodeRowsDeep(ch);
    }
    return total;
  }

  function matchesRow(row, qTokens, srcFilter) {
    const normSrc = normalizeSource(extractExplicitSource(row, row.v) || row.src, CFG.defaultSource);
    if (srcFilter && srcFilter !== 'ALL' && normSrc !== srcFilter) return false;
    if (!qTokens.length) return true;
    const hay = fold((row.v || []).join(' '));
    return qTokens.every(tok => hay.includes(tok));
  }

  function getFilteredRows(nodeId) {
    const rows = getRowsForNode(nodeId);
    const qTokens = tokensOf(getCurrentFolderQuery());
    return rows
      .map((row, idx) => ({ row: normalizeRow(row, idx, CFG.defaultSource, STANDARD_COLS, nodeId), idx }))
      .filter(item => matchesRow(item.row, qTokens, V.sourceFilter));
  }

  function getGlobalSearchResults() {
    const qTokens = tokensOf(V.query);
    const results = [];
    for (const entry of flatNodes) {
      const n = entry.node;
      if (!isLeafNode(n)) continue;
      getRowsForNode(n.id).forEach((r, idx) => {
        const norm = normalizeRow(r, idx, CFG.defaultSource, STANDARD_COLS, n.id);
        if (matchesRow(norm, qTokens, V.sourceFilter)) {
          results.push({
            nodeId: n.id,
            nodeLabel: n.label,
            pathText: entry.pathNodes.map(x => x.label).join(' / '),
            row: norm,
            idx
          });
        }
      });
      if (results.length >= (CFG.maxSearchResults || 400)) break;
    }
    return results;
  }

  function collectCatalogLookups() {
    const sets = { ma: new Set(), ten: new Set(), ser: new Set(), part: new Set() };
    const catalogItems = [];

    for (const entry of flatNodes) {
      if (!isLeafNode(entry.node)) continue;
      getRowsForNode(entry.node.id).forEach((r, idx) => {
        const norm = normalizeRow(r, idx, CFG.defaultSource, STANDARD_COLS, entry.node.id);
        const v = norm.v || [];
        const ten = String(v[2] || '').trim();
        const ser = String(v[3] || '').trim();
        const ma = String(v[4] || '').trim();
        const part = String(v[5] || '').trim();
        const note = String(v[6] || '').trim();
        if (ma) sets.ma.add(ma);
        if (ten) sets.ten.add(ten);
        if (ser) sets.ser.add(ser);
        if (part) sets.part.add(part);
        if (ma || ten || ser || part) {
          catalogItems.push({ src: norm.src, tenVT: ten, serial: ser, maVT: ma, partNo: part, ghiChu: note });
        }
      });
    }

    const sortVi = s => Array.from(s).sort((a, b) => a.localeCompare(b, 'vi'));
    return {
      maVTList: sortVi(sets.ma),
      tenVTList: sortVi(sets.ten),
      serialList: sortVi(sets.ser),
      partNoList: sortVi(sets.part),
      catalogItems
    };
  }

  function addStructuredItem(payload) {
    const targetNodeId = payload.targetNodeId || V.activeId || (flatNodes[0] && flatNodes[0].node.id);
    if (!targetNodeId) return;
    const rows = getRowsForNode(targetNodeId);
    const defaultSrcForTarget = (targetNodeId === 'tai-san' || targetNodeId === 'tai-san-co-dinh' || targetNodeId === 'cong-cu-dung-cu')
      ? 'Tài sản'
      : (V.sourceFilter !== 'ALL' ? V.sourceFilter : CFG.defaultSource);
    const src = normalizeSource(payload.src || defaultSrcForTarget, CFG.defaultSource);
    const status = normalizeStatus(payload.status || (targetNodeId === TRANSFER_FOLDER_ID ? 'BBBG' : ''));
    const newRow = normalizeRow({
      i: 'u' + uid(),
      ct: Date.now(),
      ut: Date.now(),
      folderId: targetNodeId,
      _manualMoved: true,
      src,
      status,
      trangThai: status,
      v: [src, String(rows.length + 1), String(payload.tenVT || '').trim(), String(payload.serial || '').trim(), String(payload.maVT || '').trim(), String(payload.partNo || '').trim(), String(payload.ghiChu || '').trim(), status]
    }, rows.length, src, STANDARD_COLS, targetNodeId);

    rows.push(newRow);
    persist();
    render();
    toast('Đã thêm vật tư vào danh mục');
  }

  function openAddItemModal(defaultNodeId) {
    let host = $('#mdAddItem');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mdAddItem';
      document.body.appendChild(host);
    }

    const leafEntries = flatNodes.filter(e => isLeafNode(e.node));
    const chosenId = defaultNodeId && nodeById.has(defaultNodeId) ? defaultNodeId : (leafEntries[0] && leafEntries[0].node.id) || '';
    const folderOpts = leafEntries.map(e => `<option value="${esc(e.node.id)}" ${e.node.id === chosenId ? 'selected' : ''}>${esc(e.pathNodes.map(x => x.label).join(' / '))}</option>`).join('');
    const defaultSrc = (chosenId === 'tai-san' || chosenId === 'tai-san-co-dinh' || chosenId === 'cong-cu-dung-cu')
      ? 'Tài sản'
      : (V.sourceFilter !== 'ALL' ? V.sourceFilter : CFG.defaultSource);
    const srcOpts = SRC_LIST.map(s => `<option value="${esc(s)}" ${s === defaultSrc ? 'selected' : ''}>${esc(s)}</option>`).join('');
    const statusOpts = STATUS_OPTIONS.map(st => `<option value="${esc(st)}">${st ? esc(st) : '-- Chọn trạng thái --'}</option>`).join('');
    const lookups = collectCatalogLookups();
    const toOpts = arr => arr.map(val => `<option value="${esc(val)}">${esc(val)}</option>`).join('');
    const lookupBlock = (label, id, dlId, selId, ph, list) => `
      <label style="font-size:12px;font-weight:600;">${esc(label)}
        <input id="${id}" list="${dlId}" type="text" placeholder="${esc(ph)}" style="width:100%;margin-top:3px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">
        <select id="${selId}" style="width:100%;margin-top:4px;padding:5px 6px;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;background:#f8fafc;">
          <option value="">-- Danh sách ${esc(label)} --</option>
          ${toOpts(list)}
        </select>
        <datalist id="${dlId}">${toOpts(list)}</datalist>
      </label>`;

    host.innerHTML = `
      <div class="modal-backdrop" id="addItemBackdrop" style="position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9998;padding:12px;">
        <div class="modal" style="width:100%;max-width:520px;background:#fff;color:#111;border-radius:10px;padding:16px;box-shadow:0 12px 30px rgba(0,0,0,.25);max-height:92vh;overflow-y:auto;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <h3 style="margin:0;font-size:17px;">📦 Thêm vật tư / tài sản</h3>
            <button type="button" id="btnCloseAddItem" style="border:0;background:transparent;font-size:18px;cursor:pointer;">✕</button>
          </div>
          <form id="addItemForm" style="display:flex;flex-direction:column;gap:9px;">
            <label style="font-size:12px;font-weight:600;">Thư mục lưu trữ
              <select id="aiFolder" style="width:100%;margin-top:3px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">${folderOpts}</select>
            </label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <label style="font-size:12px;font-weight:600;">Nguồn
                <select id="aiSrc" style="width:100%;margin-top:3px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">${srcOpts}</select>
              </label>
              <label style="font-size:12px;font-weight:600;">Trạng thái
                <select id="aiStatus" style="width:100%;margin-top:3px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">${statusOpts}</select>
              </label>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              ${lookupBlock('Mã VT', 'aiMaVT', 'dlMaVT', 'selMaVT', 'Chọn hoặc nhập Mã VT...', lookups.maVTList)}
              ${lookupBlock('Tên Vật Tư', 'aiTen', 'dlTenVT', 'selTenVT', 'Chọn hoặc nhập Tên Vật Tư...', lookups.tenVTList)}
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              ${lookupBlock('Serial', 'aiSerial', 'dlSerial', 'selSerial', 'Chọn hoặc nhập Serial...', lookups.serialList)}
              ${lookupBlock('Part number', 'aiPartNo', 'dlPartNo', 'selPartNo', 'Chọn hoặc nhập Part number...', lookups.partNoList)}
            </div>
            <label style="font-size:12px;font-weight:600;">Ghi chú
              <input id="aiGhiChu" type="text" placeholder="Tình trạng, vị trí, ghi chú..." style="width:100%;margin-top:3px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">
            </label>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
              ${btnHtml('btnCancelAddItem', 'neutral', 'Huỷ')}
              <button type="submit" style="${BTN_STYLE.primary}">+ Lưu vật tư</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const closeModal = () => { host.innerHTML = ''; };
    $('#btnCloseAddItem', host)?.addEventListener('click', closeModal);
    $('#btnCancelAddItem', host)?.addEventListener('click', closeModal);
    $('#addItemBackdrop', host)?.addEventListener('click', e => { if (e.target && e.target.id === 'addItemBackdrop') closeModal(); });

    const maInp = $('#aiMaVT', host);
    const tenInp = $('#aiTen', host);
    const serInp = $('#aiSerial', host);
    const partInp = $('#aiPartNo', host);
    const noteInp = $('#aiGhiChu', host);

    function autofillFromMatch(fieldKey, val) {
      if (!val) return;
      const hit = lookups.catalogItems.find(item => fold(item[fieldKey]) === fold(val));
      if (!hit) return;
      if (maInp && !maInp.value.trim() && hit.maVT) maInp.value = hit.maVT;
      if (tenInp && !tenInp.value.trim() && hit.tenVT) tenInp.value = hit.tenVT;
      if (serInp && !serInp.value.trim() && hit.serial) serInp.value = hit.serial;
      if (partInp && !partInp.value.trim() && hit.partNo) partInp.value = hit.partNo;
      if (noteInp && !noteInp.value.trim() && hit.ghiChu) noteInp.value = hit.ghiChu;
    }

    const bindDropdown = (selId, inp, fieldKey) => {
      const sel = $(selId, host);
      if (!sel || !inp) return;
      sel.addEventListener('change', () => { if (sel.value) { inp.value = sel.value; autofillFromMatch(fieldKey, sel.value); } });
      inp.addEventListener('change', () => autofillFromMatch(fieldKey, inp.value));
    };

    bindDropdown('#selMaVT', maInp, 'maVT');
    bindDropdown('#selTenVT', tenInp, 'tenVT');
    bindDropdown('#selSerial', serInp, 'serial');
    bindDropdown('#selPartNo', partInp, 'partNo');

    $('#addItemForm', host)?.addEventListener('submit', e => {
      e.preventDefault();
      addStructuredItem({
        targetNodeId: $('#aiFolder', host)?.value || chosenId,
        src: $('#aiSrc', host)?.value || defaultSrc,
        status: $('#aiStatus', host)?.value || '',
        tenVT: tenInp ? tenInp.value : '',
        serial: serInp ? serInp.value : '',
        maVT: maInp ? maInp.value : '',
        partNo: partInp ? partInp.value : '',
        ghiChu: noteInp ? noteInp.value : ''
      });
      closeModal();
    });

    tenInp?.focus();
  }

  function openNodeInSheet(nodeId) {
    const resolved = resolveTargetNodeId(nodeId) || nodeId;
    if (!resolved || !nodeById.has(resolved)) return;
    V.activeId = resolved;
    V.folderQuery = '';
    expandAncestorsOf(resolved);
    V.route = { page: 'sheet', id: resolved };
    render();
  }

  function moveRowToNode(fromNodeId, rowIdx, toNodeId, chosenStatus = '') {
    if (!toNodeId || fromNodeId === toNodeId) return;
    const srcRows = getRowsForNode(fromNodeId);
    const targetEntry = nodeById.get(toNodeId);
    if (!srcRows[rowIdx] || !targetEntry) return;

    const [moved] = srcRows.splice(rowIdx, 1);
    const dstRows = getRowsForNode(toNodeId);
    const normMoved = normalizeRow(moved, dstRows.length, CFG.defaultSource, STANDARD_COLS, toNodeId);
    normMoved.folderId = toNodeId;
    normMoved._manualMoved = true;
    normMoved.v[1] = String(dstRows.length + 1);
    const st = chosenStatus ? normalizeStatus(chosenStatus) : (toNodeId === TRANSFER_FOLDER_ID && !normMoved.v[7] ? 'BBBG' : normMoved.v[7]);
    normMoved.status = st;
    normMoved.trangThai = st;
    normMoved.v[7] = st;
    normMoved.ut = Date.now();
    dstRows.push(normMoved);

    srcRows.forEach((r, i) => {
      if (Array.isArray(r.v)) r.v[1] = String(i + 1);
      r.r = i + 1;
      r.folderId = fromNodeId;
    });

    persist();
    render();
    toast(`Đã chuyển sang "${targetEntry.node.label}"`);
  }

  function openTransferModal(fromNodeId = null) {
    let host = $('#mdTransfer');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mdTransfer';
      document.body.appendChild(host);
    }

    const candidates = [];
    for (const entry of flatNodes) {
      const n = entry.node;
      if (!isLeafNode(n) || n.id === TRANSFER_FOLDER_ID) continue;
      if (fromNodeId && n.id !== fromNodeId) continue;
      getRowsForNode(n.id).forEach((r, idx) => {
        const norm = normalizeRow(r, idx, CFG.defaultSource, STANDARD_COLS, n.id);
        candidates.push({
          fromId: n.id,
          idx,
          label: `${entry.pathNodes.map(x => x.label).join(' / ')} — ${norm.v[2] || '(Không tên)'} [SN: ${norm.v[3] || '-'}]`
        });
      });
    }

    if (!candidates.length) {
      openNodeInSheet(TRANSFER_FOLDER_ID);
      toast(`Đã mở thư mục "${TRANSFER_FOLDER_LABEL}"`);
      return;
    }

    host.innerHTML = `
      <div class="modal-backdrop" id="transferBackdrop" style="position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:9998;padding:12px;">
        <div class="modal" style="width:100%;max-width:500px;background:#fff;color:#111;border-radius:10px;padding:16px;box-shadow:0 12px 30px rgba(0,0,0,.25);">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <h3 style="margin:0;font-size:17px;">🚚 Chuyển vào ${esc(TRANSFER_FOLDER_LABEL)}</h3>
            <button type="button" id="btnCloseTransfer" style="border:0;background:transparent;font-size:18px;cursor:pointer;">✕</button>
          </div>
          <form id="transferForm" style="display:flex;flex-direction:column;gap:10px;">
            <label style="font-size:12px;font-weight:600;">Chọn vật tư / tài sản điều chuyển hoặc bàn giao
              <select id="trItemSelect" style="width:100%;margin-top:4px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">${candidates.map((c, i) => `<option value="${i}">${esc(c.label)}</option>`).join('')}</select>
            </label>
            <label style="font-size:12px;font-weight:600;">Trạng thái bàn giao / điều chuyển
              <select id="trStatusSelect" style="width:100%;margin-top:4px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;">
                <option value="BBBG">BBBG</option>
                <option value="PXK">PXK</option>
                <option value="Tốt">Tốt</option>
                <option value="Hỏng">Hỏng</option>
              </select>
            </label>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;">
              ${btnHtml('btnOpenTransferFolder', 'neutral', `📂 Mở ${esc(TRANSFER_FOLDER_LABEL)}`)}
              <div style="display:flex;gap:8px;">
                ${btnHtml('btnCancelTransfer', 'neutral', 'Huỷ')}
                <button type="submit" style="${BTN_STYLE.transfer}">🚚 Xác nhận chuyển</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;

    const closeModal = () => { host.innerHTML = ''; };
    $('#btnCloseTransfer', host)?.addEventListener('click', closeModal);
    $('#btnCancelTransfer', host)?.addEventListener('click', closeModal);
    $('#transferBackdrop', host)?.addEventListener('click', e => { if (e.target && e.target.id === 'transferBackdrop') closeModal(); });
    $('#btnOpenTransferFolder', host)?.addEventListener('click', () => { closeModal(); openNodeInSheet(TRANSFER_FOLDER_ID); });
    $('#transferForm', host)?.addEventListener('submit', e => {
      e.preventDefault();
      const pickedIdx = Number($('#trItemSelect', host)?.value ?? 0);
      const pickedStatus = $('#trStatusSelect', host)?.value || 'BBBG';
      const item = candidates[pickedIdx];
      closeModal();
      if (item) moveRowToNode(item.fromId, item.idx, TRANSFER_FOLDER_ID, pickedStatus);
    });
  }

  function findExistingNodeByCanon(canonKey) {
    for (const entry of flatNodes) {
      if (canonicalFolderKey(entry.node) === canonKey) return entry.node.id;
    }
    return null;
  }

  function createFolderUnder(parentId) {
    const candidateEntry = nodeById.get(parentId);
    const parentEntry = (candidateEntry && candidateEntry.node.id !== TRANSFER_FOLDER_ID)
      ? candidateEntry
      : (nodeById.get('thiet-bi-quang-wdm') || nodeById.get('thiet-bi-ip') || flatNodes[0]);
    const resolvedParentId = parentEntry ? parentEntry.node.id : 'thiet-bi-quang-wdm';
    const rawName = prompt(`Nhập tên thư mục mới trong "${parentEntry ? parentEntry.node.label : 'Thư mục'}":`);
    if (!rawName || !rawName.trim()) return;
    const cleanName = rawName.trim();
    const foldedName = fold(cleanName);
    const compactName = foldedName.replace(/[^a-z0-9]/g, '');

    const canonChecks = [
      ['taisancodinh', 'canon:tai-san-co-dinh', 'Tài sản cố định'],
      ['tscd', 'canon:tai-san-co-dinh', 'Tài sản cố định'],
      ['congcudungcu', 'canon:cong-cu-dung-cu', 'Công cụ dụng cụ'],
      ['ccdc', 'canon:cong-cu-dung-cu', 'Công cụ dụng cụ'],
      ['mx960', 'canon:mx960', 'MX960'],
      ['mx2000', 'canon:mx2000', 'MX2000'],
      ['mx2008', 'canon:mx2008', 'MX2008'],
      ['thietbiipkhac', 'canon:thiet-bi-ip-khac', 'Thiết bị IP khác'],
      ['modulexspsfp', 'canon:module-xsp-sfp', 'Module / XSP / SFP các loại']
    ];
    for (const [key, canon, lbl] of canonChecks) {
      if (compactName === key || compactName.includes(key)) {
        const existingId = findExistingNodeByCanon(canon);
        if (existingId) {
          openNodeInSheet(existingId);
          toast(`Thư mục "${lbl}" đã có sẵn`);
          return;
        }
      }
    }

    const existingSameLabel = flatNodes.find(e => fold(e.node.label) === foldedName);
    if (existingSameLabel) {
      openNodeInSheet(existingSameLabel.node.id);
      toast(`Thư mục "${existingSameLabel.node.label}" đã có sẵn`);
      return;
    }

    const newId = 'folder-' + uid();
    delete deletedFolders[newId];
    if (!Array.isArray(customFoldersByParent[resolvedParentId])) customFoldersByParent[resolvedParentId] = [];
    customFoldersByParent[resolvedParentId].push({
      id: newId,
      label: cleanName,
      icon: '📄',
      isCustom: true,
      isDynamicGroup: true,
      allowCreate: true,
      matchKeywords: [foldedName]
    });

    rebuildTreeIndex();
    delete V.treeCollapsed[resolvedParentId];
    if (!Array.isArray(storeData[newId])) storeData[newId] = [];
    persist();
    openNodeInSheet(newId);
    toast(`Đã tạo thư mục "${cleanName}"`);
  }

  function deleteCustomFolder(folderId) {
    if (!V.edit) {
      toast('Hãy bật "Chỉnh sửa" trước khi xoá thư mục con');
      return;
    }
    const entry = nodeById.get(folderId);
    if (!entry || !isDeletableFolder(folderId)) {
      toast('Chỉ có thể xoá thư mục con tạo thêm');
      return;
    }

    const folderLabel = entry.node.label;
    const parentId = entry.parentId;
    const itemCount = countNodeRowsDeep(entry.node);
    const msg = itemCount > 0
      ? `Xoá thư mục con "${folderLabel}"? (${itemCount} dòng vật tư bên trong sẽ được chuyển về thư mục cha)`
      : `Xoá thư mục con "${folderLabel}"?`;
    if (!confirm(msg)) return;

    const fallbackParentId = (parentId && nodeById.has(parentId)) ? parentId : (flatNodes[0] && flatNodes[0].node.id) || 'thiet-bi-ip';
    const ownRows = getRowsForNode(folderId);
    if (ownRows.length && fallbackParentId !== folderId) {
      const dstRows = getRowsForNode(fallbackParentId);
      ownRows.forEach(r => {
        const norm = normalizeRow(r, dstRows.length, CFG.defaultSource, STANDARD_COLS, fallbackParentId);
        norm.folderId = fallbackParentId;
        norm._manualMoved = true;
        norm.v[1] = String(dstRows.length + 1);
        norm.r = dstRows.length + 1;
        norm.ut = Date.now();
        dstRows.push(norm);
      });
    }
    delete storeData[folderId];

    if (parentId && Array.isArray(customFoldersByParent[parentId])) {
      customFoldersByParent[parentId] = customFoldersByParent[parentId].filter(x => x && x.id !== folderId);
      if (!customFoldersByParent[parentId].length) delete customFoldersByParent[parentId];
    }

    deletedFolders[folderId] = { id: folderId, parentId: parentId || fallbackParentId, label: folderLabel, deletedAt: Date.now() };
    delete V.treeCollapsed[folderId];
    rebuildTreeIndex();

    if (V.activeId === folderId) {
      V.activeId = fallbackParentId;
      expandAncestorsOf(fallbackParentId);
      V.route = { page: 'sheet', id: fallbackParentId };
    }

    persist();
    render();
    toast(`Đã xoá thư mục con "${folderLabel}"`);
  }

  function parseHash() {
    const m = location.hash.match(/^#\/s\/([\w-]+)/);
    if (m) {
      const resolved = resolveTargetNodeId(m[1]);
      if (resolved && nodeById.has(resolved)) {
        V.route = { page: 'sheet', id: resolved };
        V.activeId = resolved;
        expandAncestorsOf(resolved);
        return;
      }
    }
    V.route = { page: 'overview', id: null };
  }

  function renderSidebar() {
    const sb = $('#sidebar');
    if (!sb) return;

    const treeTargetParent = (V.activeId && V.activeId !== TRANSFER_FOLDER_ID) ? V.activeId : 'thiet-bi-quang-wdm';

    const renderNodes = (nodes, depth = 0) => {
      if (!Array.isArray(nodes) || !nodes.length) return '';
      return `<div class="tree-children" style="padding-left:${depth ? 12 : 0}px;border-left:${depth ? '1px dashed rgba(11,58,91,.22)' : 'none'};margin-left:${depth ? 6 : 0}px;">` +
        nodes.map(node => {
          const hasChildren = !isLeafNode(node);
          const isExpandable = hasChildren || !!node.allowCreate;
          const isCollapsed = !!V.treeCollapsed[node.id];
          const isActive = V.route.page === 'sheet' && V.activeId === node.id;
          const totalCount = countNodeRowsDeep(node);
          const childPreview = hasChildren && isCollapsed ? node.children.map(c => c.label).join(', ') : '';
          const canDelNode = isDeletableFolder(node.id);

          return `
            <div class="tree-node ${isCollapsed ? 'collapsed' : ''}" data-node="${esc(node.id)}" style="margin:2px 0;">
              <div class="tree-row ${isActive ? 'active' : ''}" style="display:flex;align-items:center;justify-content:space-between;gap:4px;padding:5px 7px;border-radius:6px;cursor:pointer;background:${isActive ? 'rgba(11,58,91,.14)' : 'transparent'};">
                <button type="button" class="tree-toggle-btn" data-toggle-node="${esc(node.id)}" aria-label="Thu gọn hoặc mở rộng" style="border:0;background:transparent;cursor:pointer;padding:0 3px;font-size:12px;line-height:1;width:16px;">
                  ${isExpandable ? (isCollapsed ? '▸' : '▾') : '•'}
                </button>
                <button type="button" class="tree-select-btn" data-node-id="${esc(node.id)}" title="${esc(childPreview ? node.label + ': ' + childPreview : node.label)}" style="flex:1;min-width:0;border:0;background:transparent;color:inherit;cursor:pointer;display:flex;align-items:center;gap:6px;text-align:left;padding:0;font-weight:${isActive || hasChildren ? '600' : '400'};">
                  <span>${esc(node.icon || (isExpandable ? '📁' : '📄'))}</span>
                  <span class="nm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(node.label)}</span>
                </button>
                ${canDelNode ? `<button type="button" ${trashBtnAttr('tree-del-btn', `data-del-folder="${esc(node.id)}"`, `Xoá thư mục "${node.label}"`, 'Bấm nút Chỉnh sửa để xoá thư mục con')} style="${V.edit ? 'border:0;background:transparent;padding:0 2px;font-size:12px;opacity:1;cursor:pointer;' : 'border:0;background:transparent;padding:0 2px;font-size:12px;opacity:.35;cursor:not-allowed;filter:grayscale(100%);'}">🗑</button>` : ''}
                <span class="ct" style="font-size:11.5px;opacity:.75;padding:1px 5px;border-radius:999px;background:rgba(11,58,91,.07);">${totalCount}</span>
              </div>
              ${!isCollapsed && hasChildren ? renderNodes(node.children, depth + 1) : ''}
              ${!isCollapsed && !hasChildren && node.allowCreate ? `
                <div style="padding-left:22px;margin:2px 0 4px;">
                  <button type="button" data-create-folder="${esc(node.id)}" style="border:1px dashed rgba(11,58,91,.35);background:transparent;color:#0b3a5b;border-radius:5px;padding:2px 8px;font-size:11.5px;cursor:pointer;">
                    ＋ Tạo mới trong ${esc(node.label)}
                  </button>
                </div>
              ` : ''}
            </div>
          `;
        }).join('') +
      `</div>`;
    };

    const ovActive = V.route.page === 'overview' && !V.query ? 'active' : '';
    sb.innerHTML = `
      <div class="tree-root">
        <button type="button" class="tree-row ${ovActive}" data-go-overview="1" style="width:100%;margin-bottom:6px;border:0;background:${ovActive ? 'rgba(11,58,91,.14)' : 'transparent'};cursor:pointer;text-align:left;padding:7px 8px;border-radius:6px;display:flex;align-items:center;gap:6px;">
          <span>🏠</span><span class="nm"><b>Vật tư - Tài sản</b></span>
        </button>
        <div style="display:flex;gap:5px;margin-bottom:8px;">
          <button type="button" data-create-folder="${esc(treeTargetParent)}" style="flex:1;text-align:center;padding:5px 6px;border:1px dashed rgba(11,58,91,.35);border-radius:6px;background:rgba(11,58,91,.04);color:#0b3a5b;font-size:11.5px;font-weight:600;cursor:pointer;">＋ Thư mục</button>
          <button type="button" id="btnTreeCollapseAll" title="Thu gọn tất cả thư mục" style="padding:5px 7px;border:1px solid rgba(11,58,91,.22);border-radius:6px;background:#fff;color:#0b3a5b;font-size:11.5px;cursor:pointer;">▾ Thu gọn</button>
          <button type="button" id="btnTreeExpandAll" title="Mở rộng tất cả thư mục" style="padding:5px 7px;border:1px solid rgba(11,58,91,.22);border-radius:6px;background:#fff;color:#0b3a5b;font-size:11.5px;cursor:pointer;">▸ Mở hết</button>
        </div>
        ${renderNodes(activeTree, 0)}
      </div>
    `;

    $('#btnTreeCollapseAll', sb)?.addEventListener('click', () => { initCollapsedState(true); renderSidebar(); });
    $('#btnTreeExpandAll', sb)?.addEventListener('click', () => { V.treeCollapsed = {}; renderSidebar(); });
  }

  function renderHorizontalBar(currentEntry) {
    const currentNode = currentEntry ? currentEntry.node : null;
    if (!currentNode) return '';

    let horizontalItems = [];
    let groupTitle = '';
    if (!isLeafNode(currentNode)) {
      horizontalItems = currentNode.children;
      groupTitle = currentNode.label;
    } else if (currentEntry.parentId) {
      const parentEntry = nodeById.get(currentEntry.parentId);
      if (parentEntry && !isLeafNode(parentEntry.node)) {
        horizontalItems = parentEntry.node.children;
        groupTitle = parentEntry.node.label;
      }
    }
    if (!horizontalItems.length) return '';

    const summaryText = horizontalItems.map(x => x.label).join(' - ');
    const chipsHtml = horizontalItems.map((item, idx) => {
      const selected = item.id === currentNode.id;
      const sep = idx < horizontalItems.length - 1 ? `<span aria-hidden="true" style="opacity:.5;padding:0 2px;font-weight:700;">-</span>` : '';
      return `
        <button type="button" class="h-folder-btn ${selected ? 'active' : ''}" data-h-node="${esc(item.id)}" style="padding:5px 10px;border-radius:6px;border:1px solid ${selected ? '#0b3a5b' : '#cbd5e1'};background:${selected ? '#0b3a5b' : '#ffffff'};color:${selected ? '#ffffff' : '#1e293b'};cursor:pointer;font-size:13px;font-weight:${selected ? '600' : '500'};white-space:nowrap;">
          ${esc(item.label)} (${countNodeRowsDeep(item)})
        </button>${sep}`;
    }).join('');

    return `
      <div class="horizontal-folder-bar" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 12px;margin-bottom:12px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;overflow-x:auto;">
        <span style="font-size:12px;font-weight:700;text-transform:uppercase;color:#334155;margin-right:4px;">${esc(groupTitle)} [${esc(summaryText)}]:</span>
        ${chipsHtml}
      </div>`;
  }

  function computeStats() {
    const counts = {};
    SRC_LIST.forEach(s => { counts[s] = 0; });
    const colorMap = {};
    let total = 0;
    let folderCount = 0;

    for (const entry of flatNodes) {
      const n = entry.node;
      if (isLeafNode(n)) folderCount++;
      for (const r of getRowsForNode(n.id)) {
        total++;
        const src = normalizeSource(extractExplicitSource(r, r.v) || r.src, CFG.defaultSource);
        counts[src] = (counts[src] || 0) + 1;
        if (r.f && typeof r.f === 'object') {
          new Set(Object.values(r.f).map(c => String(c || '').replace(/^#/, '').toUpperCase()).filter(Boolean))
            .forEach(hex => { colorMap[hex] = (colorMap[hex] || 0) + 1; });
        }
      }
    }

    return { counts, total, folderCount, colorEntries: Object.entries(colorMap).sort((a, b) => b[1] - a[1]) };
  }

  function renderStatusBadge(statusVal) {
    const st = normalizeStatus(statusVal);
    if (!st) return `<span style="opacity:.45;font-size:12px;">—</span>`;
    const bStyle = STATUS_BADGE_STYLE[st] || 'background:#f1f5f9;color:#334155;border-color:#cbd5e1;';
    return `<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid;${bStyle}">${esc(st)}</span>`;
  }

  function renderSourceSelect(currentSrc, idx) {
    const normSrc = normalizeSource(currentSrc, CFG.defaultSource);
    const opts = SRC_LIST.map(opt => `<option value="${esc(opt)}" ${normSrc === opt ? 'selected' : ''}>${esc(opt)}</option>`).join('');
    const bStyle = SOURCE_BADGE_STYLE[normSrc] || SOURCE_BADGE_STYLE['Không rõ nguồn'];
    return `<select class="row-source-select" data-idx="${idx}" title="Chọn nguồn gốc" style="padding:3px 6px;border-radius:999px;border:1px solid;font-size:12px;font-weight:600;cursor:pointer;${bStyle}">${opts}</select>`;
  }

  function renderGlobalSearchView(mainEl) {
    const results = getGlobalSearchResults();
    const rowsHtml = results.length
      ? results.map((item, i) => {
          const v = item.row.v;
          const badgeStyle = SOURCE_BADGE_STYLE[v[0]] || SOURCE_BADGE_STYLE['Không rõ nguồn'];
          return `
            <tr>
              <td style="text-align:center;">${i + 1}</td>
              <td>
                <button type="button" data-jump-folder="${esc(item.nodeId)}" style="border:0;background:transparent;color:#0b3a5b;font-weight:600;cursor:pointer;text-align:left;padding:0;">${esc(item.nodeLabel)}</button>
                <div style="font-size:11px;opacity:.65;">${esc(item.pathText)}</div>
              </td>
              <td style="white-space:nowrap;"><span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid;${badgeStyle}">${esc(v[0])}</span></td>
              <td>${esc(v[2])}</td><td>${esc(v[3])}</td><td>${esc(v[4])}</td><td>${esc(v[5])}</td><td>${esc(v[6])}</td>
              <td style="white-space:nowrap;">${renderStatusBadge(v[7])}</td>
            </tr>`;
        }).join('')
      : `<tr><td colspan="9" style="text-align:center;padding:18px;opacity:.7;">Không tìm thấy vật tư nào khớp với từ khóa "${esc(V.query)}" trên toàn bộ thư mục.</td></tr>`;

    mainEl.innerHTML = `
      <div class="view-header" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
        <div>
          <div style="font-size:12px;opacity:.7;">Tìm kiếm toàn bộ danh mục tại Trang chủ</div>
          <h2 style="margin:2px 0 0;font-size:20px;">🔍 Kết quả tìm kiếm toàn bộ: "${esc(V.query)}" <small style="font-weight:400;opacity:.7;">(${results.length} dòng)</small></h2>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${btnHtml('btnAddItemSearch', 'primary', '+ Thêm vật tư')}
          ${btnHtml('btnTransferSearch', 'transfer', `🚚 ${esc(TRANSFER_FOLDER_LABEL)}`)}
          ${btnHtml('btnBackOverview', 'neutral', '🏠 Về Trang chủ')}
        </div>
      </div>
      <div class="table-wrap responsive-table-wrap" style="overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid rgba(0,0,0,.12);border-radius:8px;background:#fff;">
        <table class="data-table" style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="white-space:nowrap;">STT</th><th style="white-space:nowrap;">Thư mục</th><th style="white-space:nowrap;">Nguồn</th>
              <th style="white-space:nowrap;">Tên Vật Tư</th><th style="white-space:nowrap;">Serial</th><th style="white-space:nowrap;">Mã VT</th>
              <th style="white-space:nowrap;">Part number</th><th style="white-space:nowrap;">Ghi chú</th><th style="white-space:nowrap;">Trạng thái</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;

    $('#btnAddItemSearch', mainEl)?.addEventListener('click', () => openAddItemModal(V.activeId));
    $('#btnTransferSearch', mainEl)?.addEventListener('click', () => openTransferModal(null));
    $('#btnBackOverview', mainEl)?.addEventListener('click', () => {
      V.query = '';
      syncSearchInputs();
      V.route = { page: 'overview', id: null };
      render();
    });
    $$('[data-jump-folder]', mainEl).forEach(btn => btn.addEventListener('click', () => openNodeInSheet(btn.getAttribute('data-jump-folder'))));
  }

  function renderOverview(mainEl) {
    const { counts, total, folderCount, colorEntries } = computeStats();
    const meta = (DATA && DATA.meta) || {};
    const meaningEntries = Object.entries(CFG.colorMeaning || {});
    const syncInfo = getSyncStatusInfo();
    const transferCount = getRowsForNode(TRANSFER_FOLDER_ID).length;

    const compactSourceChips = SRC_LIST.map(src => {
      const style = SOURCE_BADGE_STYLE[src] || SOURCE_BADGE_STYLE['Không rõ nguồn'];
      return `<span style="display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid;${style}"><span>${esc(src)}</span><strong style="font-size:13px;">${(counts[src] || 0).toLocaleString('vi-VN')}</strong></span>`;
    }).join('');

    const legendSource = colorEntries.length
      ? colorEntries.map(([hex, cnt]) => ({ hex, cnt }))
      : meaningEntries.map(([hex, label]) => ({ hex, cnt: 0, label }));

    const compactColorChips = legendSource.map(item => {
      const lbl = item.label || colorLabel(item.hex);
      return `<span style="display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border-radius:6px;background:${bgOf(item.hex)};border:1px solid rgba(0,0,0,.12);font-size:12px;font-weight:600;"><span style="width:9px;height:9px;border-radius:2px;background:#${esc(item.hex)};display:inline-block;border:1px solid rgba(0,0,0,.25);"></span><span>${esc(lbl)}</span>${item.cnt > 0 ? `<span style="opacity:.75;">(${item.cnt})</span>` : ''}</span>`;
    }).join('');

    const folderListItems = flatNodes.filter(e => isLeafNode(e.node)).map((e, idx) => {
      const n = e.node;
      const rows = getRowsForNode(n.id);
      const bySrc = {};
      SRC_LIST.forEach(s => { bySrc[s] = 0; });
      rows.forEach(r => {
        const s = normalizeSource(extractExplicitSource(r, r.v) || r.src, CFG.defaultSource);
        bySrc[s] = (bySrc[s] || 0) + 1;
      });
      const srcBreakdownHtml = SRC_LIST.map(s => {
        const cnt = bySrc[s] || 0;
        const st = SOURCE_BADGE_STYLE[s] || SOURCE_BADGE_STYLE['Không rõ nguồn'];
        return `<span style="display:inline-flex;align-items:center;gap:4px;padding:1px 7px;border-radius:999px;font-size:11.5px;font-weight:600;border:1px solid;opacity:${cnt ? '1' : '.55'};${st}">${esc(s)}: <b>${cnt}</b></span>`;
      }).join('');

      return `
        <div class="overview-list-item" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-bottom:1px solid rgba(0,0,0,.08);">
          <div style="min-width:200px;flex:1 1 240px;">
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:11.5px;opacity:.6;min-width:22px;">${idx + 1}.</span>
              <button type="button" class="link-btn" data-open-node="${esc(n.id)}" style="border:0;background:transparent;color:#0b3a5b;font-weight:700;font-size:14px;cursor:pointer;text-align:left;padding:0;">${esc(n.label)}</button>
            </div>
            <div style="font-size:11px;opacity:.62;padding-left:28px;margin-top:1px;">${esc(e.pathNodes.map(x => x.label).join(' / '))}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;flex:2 1 320px;">${srcBreakdownHtml}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-left:auto;">
            <span style="font-size:12px;opacity:.7;">Tổng:</span>
            <strong style="font-size:15px;color:#0b3a5b;min-width:28px;text-align:right;">${rows.length}</strong>
          </div>
        </div>`;
    }).join('');

    mainEl.innerHTML = `
      <div class="view-header" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <div>
          <h2 style="margin:0;font-size:19px;">📊 Tổng quan Vật tư – Tài sản</h2>
          <div style="font-size:11.5px;opacity:.72;margin-top:2px;">${esc(meta.source || 'LAB')} · ${esc(meta.generated || '')} · ☁ <b>${esc(syncInfo.syncText)}</b> (${esc(syncInfo.accountLabel)})</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
          ${btnHtml('btnOverviewAddItem', 'primary', '+ Thêm vật tư')}
          ${btnHtml('btnOverviewTransfer', 'transfer', `🚚 ${esc(TRANSFER_FOLDER_LABEL)} (${transferCount})`)}
          ${btnHtml('btnOverviewAddFolder', 'folder', '＋ Thư mục mới')}
          ${btnHtml('btnOverviewSync', 'sync', '☁ Đồng bộ')}
          ${btnHtml('btnOverviewExportAll', 'exportBtn', '📗 Xuất Excel')}
        </div>
      </div>

      <div class="compact-summary-strip" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;border-radius:8px;border:1px solid rgba(0,0,0,.1);background:#fff;margin-bottom:8px;">
        <span style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:#0b3a5b;color:#fff;font-size:12px;font-weight:600;"><span>Danh mục</span><strong style="font-size:13px;">${folderCount}</strong></span>
        <span style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:#e2e8f0;color:#0f172a;font-size:12px;font-weight:600;"><span>Tổng dòng</span><strong style="font-size:13px;">${total.toLocaleString('vi-VN')}</strong></span>
        ${compactSourceChips}
      </div>

      <div class="compact-color-strip" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 10px;border-radius:8px;border:1px solid rgba(0,0,0,.1);background:#fff;margin-bottom:10px;">
        <span style="font-size:11.5px;font-weight:700;opacity:.75;margin-right:2px;">🎨 Trạng thái:</span>
        ${compactColorChips}
      </div>

      <div class="overview-list-card" style="border:1px solid rgba(0,0,0,.12);border-radius:8px;background:#fff;overflow:hidden;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#f8fafc;border-bottom:1px solid rgba(0,0,0,.1);font-size:12px;font-weight:700;color:#334155;">
          <span>📁 Danh sách thống kê theo thư mục / danh mục (${folderCount})</span>
          <span style="opacity:.75;">Bấm tên để mở</span>
        </div>
        <div class="overview-list-body">${folderListItems || `<div style="padding:16px;text-align:center;opacity:.7;">Chưa có danh mục nào.</div>`}</div>
      </div>`;

    $$('[data-open-node]', mainEl).forEach(btn => btn.addEventListener('click', () => openNodeInSheet(btn.getAttribute('data-open-node'))));
    $('#btnOverviewTransfer', mainEl)?.addEventListener('click', () => openTransferModal(null));
    $('#btnOverviewAddFolder', mainEl)?.addEventListener('click', () => createFolderUnder('thiet-bi-quang-wdm'));
    $('#btnOverviewAddItem', mainEl)?.addEventListener('click', () => openAddItemModal(V.activeId));
    $('#btnOverviewSync', mainEl)?.addEventListener('click', () => {
      if (window.Sync && typeof window.Sync.open === 'function') window.Sync.open();
      else triggerCloudPull();
    });
    $('#btnOverviewExportAll', mainEl)?.addEventListener('click', () => exportAllXlsx('vat-tu-tai-san-all-sheets.xlsx'));
  }

  function renderMoveOptions(currentNodeId) {
    return flatNodes
      .filter(e => isLeafNode(e.node) && e.node.id !== currentNodeId)
      .map(e => `<option value="${esc(e.node.id)}">${esc(e.pathNodes.map(x => x.label).join(' / '))}</option>`)
      .join('');
  }

  function renderStatusSelect(currentStatus, idx) {
    const st = normalizeStatus(currentStatus);
    const opts = STATUS_OPTIONS.map(opt => `<option value="${esc(opt)}" ${st === opt ? 'selected' : ''}>${opt ? esc(opt) : '-- Trạng thái --'}</option>`).join('');
    const bStyle = STATUS_BADGE_STYLE[st] || 'background:#ffffff;color:#1e293b;border-color:#cbd5e1;';
    return `<select class="row-status-select" data-idx="${idx}" title="Chọn trạng thái (BBBG, PXK, Tốt, Hỏng)" style="padding:3px 6px;border-radius:6px;border:1px solid;font-size:12px;font-weight:700;cursor:pointer;${bStyle}">${opts}</select>`;
  }

  function renderTableRows(currentNodeId, entries) {
    if (!entries.length) {
      return `<tr><td colspan="9" style="text-align:center;padding:18px;opacity:.7;">Không có dữ liệu vật tư / tài sản phù hợp trong thư mục này.</td></tr>`;
    }

    const moveOpts = renderMoveOptions(currentNodeId);
    const delRowStyle = V.edit ? 'opacity:1;cursor:pointer;filter:none;' : 'opacity:.35;cursor:not-allowed;filter:grayscale(100%);';

    return entries.map(({ row, idx }) => {
      const v = row.v;
      const rowBg = row.f && typeof row.f === 'object'
        ? (() => {
            const firstHex = Object.values(row.f).map(c => String(c || '').replace(/^#/, '')).find(Boolean);
            return firstHex ? bgOf(firstHex) : '';
          })()
        : '';

      const actionCell = `
        <td style="white-space:nowrap;">
          <select class="row-move-select" data-idx="${idx}" title="Chuyển sang thư mục khác" style="max-width:118px;padding:3px 4px;border-radius:5px;border:1px solid rgba(0,0,0,.2);font-size:12px;">
            <option value="">↗ Chuyển...</option>
            ${moveOpts}
          </select>
          <button type="button" ${trashBtnAttr('btn-row-del', `data-idx="${idx}"`, 'Xoá dòng', 'Bấm nút Chỉnh sửa để xoá dòng')} style="${delRowStyle}">🗑</button>
        </td>`;

      if (!V.edit) {
        return `
          <tr data-row-idx="${idx}" style="${rowBg ? `background:${rowBg};` : ''}">
            <td style="white-space:nowrap;">${renderSourceSelect(v[0], idx)}</td>
            <td style="text-align:center;white-space:nowrap;">${esc(v[1])}</td>
            <td>${esc(v[2])}</td><td>${esc(v[3])}</td><td>${esc(v[4])}</td><td>${esc(v[5])}</td><td>${esc(v[6])}</td>
            <td style="white-space:nowrap;">${renderStatusSelect(v[7], idx)}</td>
            ${actionCell}
          </tr>`;
      }

      return `
        <tr data-row-idx="${idx}" style="${rowBg ? `background:${rowBg};` : ''}">
          <td style="white-space:nowrap;">${renderSourceSelect(v[0], idx)}</td>
          <td style="text-align:center;white-space:nowrap;">${esc(v[1])}</td>
          <td><input type="text" class="cell-edit" data-col="2" value="${esc(v[2])}"></td>
          <td><input type="text" class="cell-edit" data-col="3" value="${esc(v[3])}"></td>
          <td><input type="text" class="cell-edit" data-col="4" value="${esc(v[4])}"></td>
          <td><input type="text" class="cell-edit" data-col="5" value="${esc(v[5])}"></td>
          <td><input type="text" class="cell-edit" data-col="6" value="${esc(v[6])}"></td>
          <td style="white-space:nowrap;">${renderStatusSelect(v[7], idx)}</td>
          ${actionCell}
        </tr>`;
    }).join('');
  }

  function bindMainTableEvents(mainEl, currentNodeId) {
    ensureRowFocusStyle();

    mainEl.addEventListener('focusin', e => {
      const tr = e.target.closest('tbody tr[data-row-idx]');
      if (tr) highlightRowFocus(tr, false);
    });

    mainEl.addEventListener('click', e => {
      const tr = e.target.closest('tbody tr[data-row-idx]');
      if (tr) highlightRowFocus(tr, false);
    });

    $$('.row-source-select', mainEl).forEach(sel => sel.addEventListener('change', () => {
      const idx = Number(sel.getAttribute('data-idx'));
      const rows = getRowsForNode(currentNodeId);
      const rowObj = rows[idx];
      if (!rowObj) return;
      setRowField(rowObj, idx, 0, sel.value);
      rows[idx] = rowObj;
      persist();
      renderMain();
      restoreRowFocusByIdx(mainEl, idx);
      toast(`Đã cập nhật nguồn: ${rowObj.src}`);
    }));

    $$('.row-status-select', mainEl).forEach(sel => sel.addEventListener('change', () => {
      const idx = Number(sel.getAttribute('data-idx'));
      const rows = getRowsForNode(currentNodeId);
      const rowObj = rows[idx];
      if (!rowObj) return;
      setRowField(rowObj, idx, 7, sel.value);
      rows[idx] = rowObj;
      persist();
      renderMain();
      restoreRowFocusByIdx(mainEl, idx);
      toast(rowObj.status ? `Đã cập nhật trạng thái: ${rowObj.status}` : 'Đã xoá trạng thái');
    }));

    $$('.btn-row-del', mainEl).forEach(btn => btn.addEventListener('click', () => {
      const tr = btn.closest('tbody tr[data-row-idx]');
      highlightRowFocus(tr, true);
      if (!V.edit) { toast('Hãy bấm nút "Chỉnh sửa" để mở khoá nút xoá 🗑'); return; }
      const idx = Number(btn.getAttribute('data-idx'));
      const rows = getRowsForNode(currentNodeId);
      if (!rows[idx] || !confirm('Xoá dòng vật tư này?')) return;
      rows.splice(idx, 1);
      rows.forEach((r, i) => { r.r = i + 1; if (Array.isArray(r.v)) r.v[1] = String(i + 1); });
      persist();
      render();
      toast('Đã xoá dòng');
    }));

    $$('.row-move-select', mainEl).forEach(sel => sel.addEventListener('change', () => {
      const tr = sel.closest('tbody tr[data-row-idx]');
      highlightRowFocus(tr, true);
      if (sel.value) moveRowToNode(currentNodeId, Number(sel.getAttribute('data-idx')), sel.value);
    }));

    if (V.edit) {
      $$('tbody tr[data-row-idx]', mainEl).forEach(tr => {
        const idx = Number(tr.getAttribute('data-row-idx'));
        const rows = getRowsForNode(currentNodeId);
        const rowObj = rows[idx];
        if (!rowObj) return;
        $$('.cell-edit', tr).forEach(inp => {
          const colIdx = Number(inp.getAttribute('data-col'));
          inp.addEventListener('change', () => {
            highlightRowFocus(tr, true);
            setRowField(rowObj, idx, colIdx, inp.value);
            rows[idx] = rowObj;
            persist();
          });
        });
      });
    }
  }

  function renderMain() {
    const mainEl = $('#main');
    if (!mainEl) return;

    syncSearchInputs();

    if (V.route.page === 'overview') {
      if (V.query && V.query.trim()) renderGlobalSearchView(mainEl);
      else renderOverview(mainEl);
      return;
    }

    const currentEntry = nodeById.get(V.activeId) || flatNodes[0];
    if (!currentEntry) { renderOverview(mainEl); return; }
    V.activeId = currentEntry.node.id;

    const node = currentEntry.node;
    const breadcrumb = currentEntry.pathNodes.map(n => n.label).join(' / ');
    const allFolderRowsCount = getRowsForNode(node.id).length;
    const filtered = getFilteredRows(node.id);
    const syncInfo = getSyncStatusInfo();
    const currentFolderSearch = getCurrentFolderQuery();
    const transferCount = getRowsForNode(TRANSFER_FOLDER_ID).length;

    const srcFilterOpts = ['ALL', ...SRC_LIST].map(opt =>
      `<option value="${esc(opt)}" ${V.sourceFilter === opt ? 'selected' : ''}>${esc(opt === 'ALL' ? 'Tất cả nguồn' : opt)}</option>`
    ).join('');

    const delFolderBtnHtml = isDeletableFolder(node.id)
      ? `<button type="button" id="btnSheetDelFolder" ${trashBtnAttr('', '', `Xoá thư mục con "${node.label}"`, 'Bấm nút Chỉnh sửa để mở khoá xoá thư mục con')} style="${BTN_STYLE.dangerFolder}${V.edit ? 'opacity:1;cursor:pointer;filter:none;' : 'opacity:.35;cursor:not-allowed;filter:grayscale(100%);'}">🗑 Xoá thư mục</button>`
      : '';

    const transferBtnHtml = node.id !== TRANSFER_FOLDER_ID
      ? btnHtml('btnSheetTransfer', 'transfer', `🚚 ${esc(TRANSFER_FOLDER_LABEL)} (${transferCount})`)
      : '';

    mainEl.innerHTML = `
      <div class="view-header" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div>
          <div style="font-size:12px;opacity:.75;">${esc(breadcrumb)} · ☁ ${esc(syncInfo.syncText)} (${esc(syncInfo.accountLabel)})</div>
          <h2 style="margin:2px 0 0;font-size:20px;">${esc(node.icon || '📄')} ${esc(node.label)} <small style="font-weight:400;opacity:.7;">(${filtered.length}/${allFolderRowsCount} dòng trong thư mục)</small></h2>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <div style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:7px;border:1px solid #cbd5e1;background:#ffffff;">
            <span aria-hidden="true">🔎</span>
            <input id="folderSearchInput" type="search" value="${esc(currentFolderSearch)}" placeholder="Tìm chỉ trong ${esc(node.label)}…" autocomplete="off" style="border:0;outline:none;background:transparent;font-size:12.5px;min-width:150px;max-width:210px;color:#0f172a;">
            ${currentFolderSearch ? `<button type="button" id="btnClearFolderSearch" title="Xoá từ khoá trong thư mục" style="border:0;background:transparent;cursor:pointer;font-size:12px;opacity:.7;padding:0 2px;">✕</button>` : ''}
          </div>
          <select id="selSourceFilter" aria-label="Lọc theo nguồn" style="padding:7px 10px;border-radius:7px;border:1px solid #cbd5e1;background:#ffffff;color:#1e293b;font-size:13px;font-weight:600;cursor:pointer;">${srcFilterOpts}</select>
          ${btnHtml('btnSheetAddItem', 'primary', '+ Thêm vật tư')}
          ${transferBtnHtml}
          ${btnHtml('btnSheetAddFolder', 'folder', '＋ Tạo thư mục con')}
          ${delFolderBtnHtml}
          ${btnHtml('btnSheetOverview', 'neutral', '🏠 Tổng quan')}
        </div>
      </div>

      ${renderHorizontalBar(currentEntry)}

      <div class="table-wrap responsive-table-wrap" style="overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid rgba(0,0,0,.12);border-radius:8px;background:#fff;">
        <table class="data-table" style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th style="white-space:nowrap;">Nguồn</th><th style="white-space:nowrap;">STT</th><th style="white-space:nowrap;">Tên Vật Tư</th>
              <th style="white-space:nowrap;">Serial</th><th style="white-space:nowrap;">Mã VT</th><th style="white-space:nowrap;">Part number</th>
              <th style="white-space:nowrap;">Ghi chú</th><th style="white-space:nowrap;">Trạng thái</th><th style="white-space:nowrap;">Thao tác</th>
            </tr>
          </thead>
          <tbody>${renderTableRows(node.id, filtered)}</tbody>
        </table>
      </div>`;

    const folderInp = $('#folderSearchInput', mainEl);
    folderInp?.addEventListener('input', () => {
      V.folderQuery = folderInp.value || '';
      V.query = V.folderQuery;
      syncSearchInputs();
      renderMain();
    });
    $('#btnClearFolderSearch', mainEl)?.addEventListener('click', () => {
      V.folderQuery = '';
      V.query = '';
      syncSearchInputs();
      renderMain();
    });
    $('#selSourceFilter', mainEl)?.addEventListener('change', e => { V.sourceFilter = e.target.value || 'ALL'; renderMain(); });
    $('#btnSheetAddItem', mainEl)?.addEventListener('click', () => openAddItemModal(node.id));
    $('#btnSheetTransfer', mainEl)?.addEventListener('click', () => openTransferModal(node.id));
    $('#btnSheetAddFolder', mainEl)?.addEventListener('click', () => createFolderUnder(node.id));
    $('#btnSheetDelFolder', mainEl)?.addEventListener('click', () => deleteCustomFolder(node.id));
    $('#btnSheetOverview', mainEl)?.addEventListener('click', () => { V.folderQuery = ''; V.route = { page: 'overview', id: null }; render(); });
    $$('[data-h-node]', mainEl).forEach(btn => btn.addEventListener('click', () => openNodeInSheet(btn.getAttribute('data-h-node'))));

    bindMainTableEvents(mainEl, node.id);
  }

  function render() {
    rebuildTreeIndex();
    syncPublicHandles();
    syncSearchInputs();
    renderSidebar();
    renderMain();
  }

  function exportAllXlsx(filename) {
    if (typeof XLSX === 'undefined') return;
    const wb = XLSX.utils.book_new();
    const used = new Set();
    for (const entry of flatNodes) {
      if (!isLeafNode(entry.node)) continue;
      const rows = getRowsForNode(entry.node.id).map((r, i) => normalizeRow(r, i, CFG.defaultSource, STANDARD_COLS, entry.node.id).v);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([STANDARD_COLS.slice(), ...rows]), sanitizeSheetName(CFG.sheetLabels[entry.node.id] || entry.node.label, used));
    }
    XLSX.writeFile(wb, filename);
  }

  function refreshFromSync(remotePayload) {
    const prevStoreMap = clone(storeData);
    const payload = (remotePayload && remotePayload.data && typeof remotePayload.data === 'object')
      ? remotePayload.data
      : remotePayload;

    if (payload && typeof payload === 'object') {
      const remoteUpdated = Number(payload.updatedAt || payload.ts || 0);
      const localUpdated = Number(ST.updatedAt || 0);
      const shouldAcceptRemote = !ST.dirty || (remoteUpdated > 0 && localUpdated > 0 && remoteUpdated > localUpdated);

      if (shouldAcceptRemote) {
        if (Array.isArray(payload.sheets)) ST.sheets = clone(payload.sheets);
        if (payload.customFolders && typeof payload.customFolders === 'object') ST.customFolders = clone(payload.customFolders);
        else if (payload.slips && payload.slips._customFolders && typeof payload.slips._customFolders === 'object') ST.customFolders = clone(payload.slips._customFolders);
        if (payload.deletedFolders && typeof payload.deletedFolders === 'object') ST.deletedFolders = clone(payload.deletedFolders);
        if (payload.slips && typeof payload.slips === 'object') ST.slips = Object.assign({ xuat: [], nhap: [] }, clone(payload.slips));
        if (remoteUpdated > 0) ST.updatedAt = remoteUpdated;
        ST.dirty = false;
      }
    }

    if (ST && ST.customFolders && typeof ST.customFolders === 'object') customFoldersByParent = clone(ST.customFolders);
    if (ST && ST.deletedFolders && typeof ST.deletedFolders === 'object') deletedFolders = clone(ST.deletedFolders);
    rebuildTreeIndex();
    ensureIds(ST.sheets || []);
    storeData = buildStoreFromSheets(ST.sheets || [], prevStoreMap);
    ST.sheets = buildSheetsFromStore(storeData);
    syncPublicHandles();

    try {
      localStorage.setItem(LS('state'), JSON.stringify({
        ver: (DATA && DATA.meta && DATA.meta.version) || '',
        customFolders: customFoldersByParent,
        deletedFolders: deletedFolders,
        sheets: ST.sheets,
        slips: ST.slips,
        dirty: ST.dirty,
        updatedAt: ST.updatedAt || Date.now()
      }));
    } catch (_) {}

    const d = $('#dirty');
    if (d) d.hidden = !ST.dirty;
    render();
  }

  function setBaselineData(nextData) {
    if (!nextData || !Array.isArray(nextData.sheets)) return;
    DATA = nextData;
    syncPublicHandles();
    loadState();
    parseHash();
    render();
  }

  function bindEvents() {
    const sb = $('#sidebar');
    const sidebar = $('#sidebar');
    const overlay = $('#overlay');
    const closeMobileSidebar = () => {
      if (sidebar) sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('show');
    };

    if (sb) {
      sb.addEventListener('click', e => {
        const delFolderBtn = e.target.closest('[data-del-folder]');
        if (delFolderBtn) { e.stopPropagation(); deleteCustomFolder(delFolderBtn.getAttribute('data-del-folder')); return; }

        const toggleBtn = e.target.closest('[data-toggle-node]');
        if (toggleBtn) { e.stopPropagation(); const nid = toggleBtn.getAttribute('data-toggle-node'); V.treeCollapsed[nid] = !V.treeCollapsed[nid]; renderSidebar(); return; }

        if (e.target.closest('[data-go-overview]')) { V.folderQuery = ''; V.route = { page: 'overview', id: null }; render(); closeMobileSidebar(); return; }

        const createF = e.target.closest('[data-create-folder]');
        if (createF) { createFolderUnder(createF.getAttribute('data-create-folder')); return; }

        const nodeBtn = e.target.closest('[data-node-id]');
        if (nodeBtn) {
          const nid = nodeBtn.getAttribute('data-node-id');
          if (nid && nodeById.has(nid)) {
            const entry = nodeById.get(nid);
            const hasChildren = entry && !isLeafNode(entry.node);
            if (hasChildren) V.treeCollapsed[nid] = !V.treeCollapsed[nid];
            openNodeInSheet(nid);
            if (!hasChildren) closeMobileSidebar();
          }
        }
      });
    }

    const gq = $('#gq');
    const gqClear = $('#gqClear');
    gq?.addEventListener('input', () => {
      const val = gq.value || '';
      if (V.route.page === 'sheet') { V.folderQuery = val; V.query = val; }
      else { V.query = val; V.folderQuery = ''; }
      if (gqClear) gqClear.hidden = !val;
      renderMain();
    });
    gqClear?.addEventListener('click', () => {
      if (V.route.page === 'sheet') V.folderQuery = '';
      V.query = '';
      if (gq) gq.value = '';
      if (gqClear) gqClear.hidden = true;
      renderMain();
    });

    const btnEdit = $('#btnEdit');
    const editbar = $('#editbar');
    btnEdit?.addEventListener('click', () => {
      V.edit = !V.edit;
      btnEdit.setAttribute('aria-pressed', String(V.edit));
      if (editbar) editbar.hidden = !V.edit;
      render();
    });

    $('#btnTheme')?.addEventListener('click', () => document.body.classList.toggle('dark'));
    $('#btnPrint')?.addEventListener('click', () => window.print());

    const menuExport = $('#menuExport');
    menuExport?.addEventListener('click', e => {
      const act = e.target.closest('[data-act]')?.getAttribute('data-act');
      if (!act) return;
      if (act === 'reset') {
        if (confirm('Khôi phục toàn bộ dữ liệu gốc? Mọi thay đổi chưa xuất sẽ mất.')) { resetToBaseline(); render(); toast('Đã khôi phục dữ liệu gốc'); }
      } else if (act === 'json-out') {
        const blob = new Blob([JSON.stringify({ customFolders: customFoldersByParent, deletedFolders, sheets: ST.sheets, slips: ST.slips, updatedAt: ST.updatedAt || Date.now() }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vat-tu-tai-san-backup.json'; a.click();
      } else if (act === 'json-in') {
        $('#fileIn')?.click();
      } else if (act === 'csv-cur') {
        const targetId = V.activeId || (flatNodes[0] && flatNodes[0].node.id);
        const rows = targetId ? getRowsForNode(targetId) : [];
        const csvLines = [STANDARD_COLS.join(',')].concat(rows.map((r, i) => normalizeRow(r, i, CFG.defaultSource, STANDARD_COLS, targetId).v.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')));
        const blob = new Blob(['\ufeff' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${targetId || 'sheet'}.csv`; a.click();
      } else if (act === 'xlsx-cur' && typeof XLSX !== 'undefined') {
        const targetId = V.activeId || (flatNodes[0] && flatNodes[0].node.id);
        const entry = nodeById.get(targetId);
        const rows = targetId ? getRowsForNode(targetId).map((r, i) => normalizeRow(r, i, CFG.defaultSource, STANDARD_COLS, targetId).v) : [];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([STANDARD_COLS.slice(), ...rows]), sanitizeSheetName(entry ? entry.node.label : 'Sheet', new Set()));
        XLSX.writeFile(wb, `${targetId || 'sheet'}.xlsx`);
      } else if (act === 'xlsx-all') {
        exportAllXlsx('vat-tu-tai-san-all.xlsx');
      }
      menuExport.removeAttribute('open');
    });

    const fileIn = $('#fileIn');
    fileIn?.addEventListener('change', () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (parsed.customFolders) customFoldersByParent = clone(parsed.customFolders);
          if (parsed.deletedFolders) deletedFolders = clone(parsed.deletedFolders);
          rebuildTreeIndex();
          initCollapsedState(true);
          if (Array.isArray(parsed.sheets)) { ensureIds(parsed.sheets); storeData = buildStoreFromSheets(parsed.sheets); }
          if (parsed.slips) ST.slips = Object.assign({ xuat: [], nhap: [] }, clone(parsed.slips));
          persist();
          render();
          toast('Đã nhập sao lưu JSON');
        } catch (_) { toast('File JSON không hợp lệ', 3500); }
      };
      reader.readAsText(f);
      fileIn.value = '';
    });

    $('#btnMenu')?.addEventListener('click', () => { sidebar?.classList.toggle('open'); overlay?.classList.toggle('show'); });
    overlay?.addEventListener('click', closeMobileSidebar);

    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement !== gq && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || '')) {
        e.preventDefault(); gq?.focus();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) triggerCloudPull();
    });
    window.addEventListener('online', () => triggerCloudPull());
    window.addEventListener('hashchange', () => { parseHash(); render(); });
    window.addEventListener('lab:data-ready', e => {
      const next = (e && e.detail) || getExternalBaseline();
      if (next && Array.isArray(next.sheets)) setBaselineData(next);
    });
    window.addEventListener('sync:status', () => renderMain());
    window.addEventListener('lab:sync-state', () => renderMain());
    window.addEventListener('sync:updated', e => refreshFromSync(e && e.detail ? e.detail : null));
    window.addEventListener('storage', e => { if (!e || e.key === LS('state')) { loadState(); render(); } });
  }

  function initSyncBridge() {
    if (!window.Sync || typeof window.Sync.init !== 'function') return;
    try {
      const res = window.Sync.init(window.LabApp);
      const afterInit = () => {
        syncStoreFromST();
        triggerCloudPull();
        render();
      };
      if (res && typeof res.then === 'function') res.then(afterInit).catch(afterInit);
      else afterInit();
    } catch (_) {}
  }

  function boot() {
    let settled = false;
    const finishBoot = () => {
      if (settled) return;
      settled = true;
      try {
        const tEl = $('#appTitle');
        const sEl = $('#appSub');
        if (tEl) tEl.textContent = CFG.title || 'Tài sản – Vật tư Truyền dẫn LAB';
        if (sEl) sEl.textContent = CFG.subtitle || '';
        const ext = getExternalBaseline();
        if (ext && Array.isArray(ext.sheets)) DATA = ext;
        syncPublicHandles();
        loadState();
        parseHash();
        bindEvents();
        render();
      } catch (e) {
        renderOverview($('#main') || document.body);
        toast('Đã tải giao diện dự phòng', 3500);
      } finally {
        hideBoot();
        initSyncBridge();
      }
    };

    const initialExt = getExternalBaseline();
    if (window.__DATA_ALL_LOADED && initialExt && Array.isArray(initialExt.sheets)) {
      finishBoot();
      return;
    }
    const waitTimer = setTimeout(finishBoot, 600);
    window.addEventListener('lab:data-ready', () => { clearTimeout(waitTimer); finishBoot(); }, { once: true });
  }

  window.LabApp = {
    ver: BUILD, CFG, DATA, ST, V, esc, normalizeSource, sheetById, labelOf, isStock, stockRows, touch,
    saveLocal, persist, resetToBaseline, refresh: refreshFromSync, setData: setBaselineData,
    toast, openAddItemModal, openTransferModal, deleteCustomFolder, getActiveSearchQuery,
    pullCloud: triggerCloudPull, pushCloud: triggerCloudPush
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
