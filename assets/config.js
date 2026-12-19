/* =====================================================================
   assets/config.js – CẤU HÌNH VẬT TƯ – TÀI SẢN TRUYỀN DẪN LAB
   ===================================================================== */
(function () {
  'use strict';

  var DEFAULT_TREE_MENU = [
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
              id: 'mx960',
              label: 'MX960',
              icon: '📄',
              matchKeywords: ['mx960', 'mx-960', 'mx 960']
            },
            {
              id: 'mx2000',
              label: 'MX2000',
              icon: '📄',
              matchKeywords: ['mx2000', 'mx-2000', 'mx 2000']
            },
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
          matchKeywords: ['module', 'xsp', 'sfp', 'qsfp', 'xfp', 'transceiver', '光模块']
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

  var existing = window.APP_CONFIG || {};
  window.APP_CONFIG = Object.assign({
    title: 'Tài sản – Vật tư Truyền dẫn LAB',
    subtitle: '',
    sourceLabel: 'Nguồn',
    sourceOptions: ['Vật tư', 'Tài sản', 'Đo kiểm', 'Sửa chữa', 'Không rõ nguồn'],
    defaultSource: 'Không rõ nguồn',
    storageKey: 'vat-tu-tai-san-lab-v2',
    groupNames: ['Truyền dẫn & Thiết bị', 'Vật tư & Tài sản khác'],
    sheetRouteMap: {
      'mx-960': 'mx960',
      'mx-2000': 'mx2000',
      'mx-2008': 'mx2008'
    },
    blockRouteMap: {},
    sheetLabels: {
      'alcatel-1850-1830': 'Alcatel 1850/1830',
      'truyen-dan-khac': 'Truyền dẫn khác',
      'tai-san-co-dinh': 'Tài sản cố định',
      'cong-cu-dung-cu': 'Công cụ dụng cụ',
      'mx960': 'MX960',
      'mx2000': 'MX2000',
      'mx2008': 'MX2008',
      'thiet-bi-ip-khac': 'Thiết bị IP khác',
      'module-xsp-sfp': 'Module / XSP / SFP các loại'
    },
    colorMeaning: {},
    maxSearchResults: 400,
    treeMenu: DEFAULT_TREE_MENU
  }, existing, {
    treeMenu: (Array.isArray(existing.treeMenu) && existing.treeMenu.length) ? existing.treeMenu : DEFAULT_TREE_MENU
  });
})();
```[cite: 2]

#### `app.js` (các phần chỉnh sửa chính — giữ nguyên toàn bộ UI/tính năng còn lại)
Trong `app.js`, áp dụng các cập nhật sau (hoặc thay toàn bộ khối tương ứng):

1. Thêm `mx960` và `mx2000` vào `DEFAULT_TREE_MENU` (dưới `thiet-bi-ip`)[cite: 1, 2].
2. Trong `ensureRequiredSubfolders`:
```javascript
    const fixedIpChildren = [
      { id: 'mx960', label: 'MX960', icon: '📄', matchKeywords: ['mx960', 'mx-960', 'mx 960'] },
      { id: 'mx2000', label: 'MX2000', icon: '📄', matchKeywords: ['mx2000', 'mx-2000', 'mx 2000'] },
      { id: 'mx2008', label: 'MX2008', icon: '📄', matchKeywords: ['mx2008', 'mx-2008', 'mx 2008'] },
      { id: 'thiet-bi-ip-khac', label: 'Thiết bị IP khác', icon: '📄', matchKeywords: ['thiet bi ip khac', 'thiết bị ip khác', 'ip khac', 'asr9010', 'ne40e'] }
    ];
```[cite: 1]
3. Trong `triggerCloudPull` (khi bấm đồng bộ thủ công từ `btnOverviewSync`, hỗ trợ kéo đầy đủ nếu cần):
```javascript
  function triggerCloudPull(forceFull) {
    const s = window.Sync;
    if (!s) return;
    try {
      if (forceFull && typeof s.pullFull === 'function') {
        const res = s.pullFull();
        if (res && typeof res.then === 'function') res.then(d => { if (d) refreshFromSync(d); }).catch(() => {});
      } else if (typeof s.pull === 'function') {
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
```[cite: 1, 3]
4. Trong `refreshFromSync`: ưu tiên giữ `storeData` được hợp nhất từ `payload.sheets` **và** `prevStoreMap`, đồng thời gọi `rebuildTreeIndex()` trước khi `buildStoreFromSheets` để mọi `folderId` như `mx960`, `mx2000`, `mx2008`, `thiet-bi-ip-khac` đều có bucket sẵn[cite: 1, 3].

#### `sync.js` (các chỉnh sửa trọng tâm để đồng bộ thư mục & dòng đầy đủ)
1. Trong `firebaseAdapter.buildColQuery`: khi `col === 'folders'`, luôn lấy toàn bộ danh sách thư mục (`return FS.query(colRef);`) để thư mục mới tạo trên thiết bị khác không bao giờ bị lọc mất theo `sinceMs`[cite: 3].
2. Trong `onDocs`: sau khi áp dụng `folders` / `blocks` / `rows`, nếu `changed > 0`, gọi `A.refresh(...)` trực tiếp (kèm `rebuildTreeIndex` qua `refreshFromSync`) để không bị trễ 150ms khi mở thư mục[cite: 1, 3].
3. Trong panel **🔄 Đồng bộ ngay** (`[data-sy="now"]`): gọi `pullNow(true)` (kèm `push()` nếu không phải Guest) để đối chiếu lại toàn bộ `folders` và các thay đổi còn thiếu[cite: 3].

```javascript
// Thay thế hàm buildColQuery trong firebaseAdapter() của sync.js
    function buildColQuery(name, sinceMs, forceFull) {
      var colRef = FS.collection(db, 'workspaces', ws(), name);
      if (name === 'folders') {
        return FS.query(colRef);
      }
      if (!forceFull && sinceMs && sinceMs > 2000) {
        return FS.query(colRef, FS.where('upd', '>=', FS.Timestamp.fromMillis(sinceMs - 2000)));
      }
      return FS.query(colRef);
    }
```[cite: 3]

```javascript
// Trong bindPanel() của sync.js, phần xử lý data-sy="now"
      else if (a === 'now') {
        S.err = '';
        S.retry = 0;
        S.quotaUntil = 0;
        tripQuotaGuard._toasted = false;
        pullNow(true);
        push();
      }
```[cite: 3]

---

### 4. Kiểm tra nhanh sau khi cập nhật
* Mở DevTools → Console, kiểm tra `window.LabApp.CFG.treeMenu` có đủ `mx960`, `mx2000`, `mx2008`, `thiet-bi-ip-khac`[cite: 1, 2].
* Nếu Firestore Rules đang chặn `getDocs` trên `workspaces/{ws}/folders` hoặc `rows`, bấm **☁ Đồng bộ** để xem thông báo lỗi cụ thể[cite: 3].

Bạn có muốn mình xuất sẵn 3 file đã ghép hoàn chỉnh (không cắt gọn) hoặc kiểm tra thêm Firestore Rules hiện tại không?
