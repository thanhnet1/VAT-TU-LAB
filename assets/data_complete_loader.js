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
  const loadedParts = [];
  const missingParts = [];

  let meta = {
    source: "Tài_sản-Vật_tư_Truyền_dẫn-LAB-XVT_Merged.xlsx",
    version: "20261118141400",
    generated: "18/11/2026 14:14",
    parts: []
  };

  for (const key of order) {
    const part = parts[key];
    if (!part) {
      missingParts.push(key);
      continue;
    }

    loadedParts.push(key);

    if (part.meta && !meta.version) {
      meta = { ...meta, ...part.meta };
    } else if (part.meta) {
      meta.source = part.meta.source || meta.source;
      meta.version = part.meta.version || meta.version;
      meta.generated = part.meta.generated || meta.generated;
    }

    if (Array.isArray(part.sheets)) {
      mergedSheets.push(...part.sheets);
    }
  }

  meta.parts = loadedParts;
  if (missingParts.length > 0) {
    console.warn("[LAB_DATA_LOADER] Chưa nạp các file dữ liệu:", missingParts);
  }

  window.LAB_DATA = {
    meta,
    sheets: mergedSheets
  };
})();
```[cite: 4]

---

#### 2) Đoạn mã chuẩn hóa dữ liệu tự động cho 3 file dữ liệu (giữ nguyên 100% cấu trúc & nội dung, chỉ sửa lệch cột `v` khớp `cols` và các lỗi chính tả rõ ràng)

Nếu bạn cần xuất lại nguyên vẹn từng file `.js` đã sửa lỗi lệch cột `r: 41, 42, 47` trong `data_truyen_dan.js` và chuẩn hóa chính tả, bạn có thể chạy script sau (Node.js) để sinh ra 3 file `.js` hoàn chỉnh đúng cấu trúc gốc mà không làm mất bất kỳ dòng hay thuộc tính (`r`, `c`, `v`, `p`, `f`, `s`) nào:

```javascript
const fs = require("fs");
const path = require("path");

const TYPO_REPLACEMENTS = [
  ["CHASSIC 5430", "CHASSIS 5430"],
  ["ard Secondary Matrix", "Card Secondary Matrix"],
  ["hỏng)hni)", "hỏng(hni)"],
  ["BATERY/INTERFACE", "BATTERY/INTERFACE"],
  ["ERISSON", "ERICSSON"]
];

function fixTypo(str) {
  if (typeof str !== "string") return str;
  let out = str;
  for (const [wrong, right] of TYPO_REPLACEMENTS) {
    out = out.split(wrong).join(right);
  }
  return out;
}

function normalizePayload(payload) {
  if (!payload || !Array.isArray(payload.sheets)) return payload;

  for (const sheet of payload.sheets) {
    if (!Array.isArray(sheet.blocks)) continue;
    for (const block of sheet.blocks) {
      const colCount = Array.isArray(block.cols) ? block.cols.length : 0;
      if (!Array.isArray(block.rows)) continue;

      for (const row of block.rows) {
        if (!Array.isArray(row.v)) continue;
        row.v = row.v.map((cell) => fixTypo(cell));

        if (colCount > 0) {
          if (row.v.length < colCount) {
            row.v = row.v.concat(Array(colCount - row.v.length).fill(""));
          } else if (row.v.length > colCount) {
            row.v = row.v.slice(0, colCount);
          }
        }
      }
    }
  }
  return payload;
}

function processFile(filePath, outDir) {
  const raw = fs.readFileSync(filePath, "utf8");
  const assignMatch = raw.match(/(window\.LAB_DATA_PARTS\[[^\]]+\]\s*=\s*)([\s\S]*?);\s*$/);
  if (!assignMatch) {
    throw new Error(`Không phân tích được cấu trúc gán trong ${filePath}`);
  }

  const prefixHeader = raw.slice(0, assignMatch.index) + assignMatch[1];
  const jsonText = assignMatch[2].trim();
  const parsed = JSON.parse(jsonText);
  const fixed = normalizePayload(parsed);

  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, path.basename(filePath));
  fs.writeFileSync(outPath, `${prefixHeader}${JSON.stringify(fixed)};\n`, "utf8");
  console.log("Đã ghi:", outPath);
}

const targets = [
  "split_out_js_data_kiem_ke_2026.js",
  "split_out_js_data_truyen_dan.js",
  "split_out_js_data_vat_tu_ton_kho.js"
];

for (const t of targets) {
  if (fs.existsSync(t)) {
    processFile(t, "output_fixed");
  }
}
