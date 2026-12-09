/* =====================================================================
   BỘ GỘP DỮ LIỆU: Tài sản – Vật tư Truyền dẫn LAB
   Tự động hợp nhất các file dữ liệu theo từng thư mục/nhóm chức năng
   ===================================================================== */
(function () {
  'use strict';

  var parts = window.LAB_DATA_PARTS && typeof window.LAB_DATA_PARTS === 'object'
    ? window.LAB_DATA_PARTS
    : {};

  var order = [
    'data_truyen_dan.js',
    'data_kiem_ke_2026.js',
    'data_vat_tu_ton_kho.js'
  ];

  var mergedSheets = [];
  var sheetIndexById = Object.create(null);
  var loadedParts = [];
  var missingParts = [];

  var meta = {
    source: 'Tài_sản-Vật_tư_Truyền_dẫn-LAB-XVT_Merged.xlsx',
    version: '20261118141400',
    generated: '18/11/2026 14:14',
    parts: []
  };

  function mergeSheetItem(incomingSheet) {
    if (!incomingSheet || typeof incomingSheet !== 'object') return;
    var sid = incomingSheet.id;
    if (sid && Object.prototype.hasOwnProperty.call(sheetIndexById, sid)) {
      var existing = mergedSheets[sheetIndexById[sid]];
      if (Array.isArray(incomingSheet.blocks) && incomingSheet.blocks.length) {
        existing.blocks = (existing.blocks || []).concat(incomingSheet.blocks);
      }
      if (!existing.label && incomingSheet.label) {
        existing.label = incomingSheet.label;
      }
      return;
    }

    var cloned = Object.assign({}, incomingSheet, {
      blocks: Array.isArray(incomingSheet.blocks) ? incomingSheet.blocks.slice() : []
    });
    var idx = mergedSheets.length;
    mergedSheets.push(cloned);
    if (sid) {
      sheetIndexById[sid] = idx;
    }
  }

  for (var i = 0; i < order.length; i++) {
    var key = order[i];
    var part = parts[key];
    if (!part) {
      missingParts.push(key);
      continue;
    }

    loadedParts.push(key);

    if (part.meta && typeof part.meta === 'object') {
      meta.source = part.meta.source || meta.source;
      meta.version = part.meta.version || meta.version;
      meta.generated = part.meta.generated || meta.generated;
    }

    if (Array.isArray(part.sheets)) {
      for (var j = 0; j < part.sheets.length; j++) {
        mergeSheetItem(part.sheets[j]);
      }
    }
  }

  // Hỗ trợ thêm nếu có part nào nằm ngoài danh sách order nhưng đã nạp vào window.LAB_DATA_PARTS
  Object.keys(parts).forEach(function (extraKey) {
    if (order.indexOf(extraKey) !== -1) return;
    var extraPart = parts[extraKey];
    if (!extraPart || typeof extraPart !== 'object') return;
    loadedParts.push(extraKey);
    if (Array.isArray(extraPart.sheets)) {
      for (var k = 0; k < extraPart.sheets.length; k++) {
        mergeSheetItem(extraPart.sheets[k]);
      }
    }
  });

  meta.parts = loadedParts;

  if (missingParts.length > 0 && typeof console !== 'undefined' && console.warn) {
    console.warn('[LAB_DATA_LOADER] Chưa nạp các file dữ liệu:', missingParts);
  }

  window.LAB_DATA = {
    meta: meta,
    sheets: mergedSheets
  };
})();
