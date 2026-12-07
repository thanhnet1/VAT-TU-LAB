/* =====================================================================
   BỘ GỘP DỮ LIỆU: Tài sản – Vật tư Truyền dẫn LAB
   Tự động hợp nhất các file dữ liệu theo từng thư mục/nhóm chức năng
   ===================================================================== */
(function () {
  const parts = window.LAB_DATA_PARTS || {};
  const order = [
    "data_truyen_dan.js",
    "data_kiem_ke_2026.js",
    "data_vat_tu_ton_kho.js"
  ];

  const mergedSheets = [];
  let meta = {
    source: "Tài_sản-Vật_tư_Truyền_dẫn-LAB-XVT_Merged.xlsx",
    version: "20261118141400",
    generated: "18/11/2026 14:14"
  };

  for (const key of order) {
    const part = parts[key];
    if (!part) continue;
    if (part.meta) meta = part.meta;
    if (Array.isArray(part.sheets)) {
      mergedSheets.push(...part.sheets);
    }
  }

  window.LAB_DATA = {
    meta,
    sheets: mergedSheets
  };
})();
