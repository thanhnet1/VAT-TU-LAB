/* =====================================================================
   assets/sync.js – ĐỒNG BỘ DỮ LIỆU ĐA THIẾT BỊ & PHÂN QUYỀN (Admin vs Guest)
   Phiên bản: 2026.12.19-quota-folder-sync
   ===================================================================== */
(function () {
  'use strict';

  var BUILD = '2026.12.19-quota-folder-sync';
  var SOURCE_OPTIONS = ['Vật tư', 'Tài sản', 'Đo kiểm', 'Sửa chữa', 'Không rõ nguồn'];
  var DEFAULT_SOURCE = 'Không rõ nguồn';
  var STANDARD_COLS = ['Nguồn', 'STT', 'Tên Vật Tư', 'Serial', 'Mã VT', 'Part number', 'Ghi chú', 'Trạng thái'];
  var QUOTA_COOLDOWN_MS = 15 * 60 * 1000;
  var MIN_POLL_GAP_MS = 30 * 1000;

  var DEFAULT_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAzE8Eb7Jd2j2FTt6nVw3gJ57ENBV-soeA',
    authDomain: 'minigame-8a94c.firebaseapp.com',
    databaseURL: 'https://minigame-8a94c-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'minigame-8a94c',
    storageBucket: 'minigame-8a94c.firebasestorage.app',
    messagingSenderId: '604735984087',
    appId: '1:604735984087:web:83b5926e168efb02c6bb92',
    measurementId: 'G-4FXBFBE74T'
  };

  var DEFAULT_AUTH_USERS = {
    admin: { email: 'admin@lab.com', role: 'admin', password: 'Admin@123456' },
    khach: { email: 'khach@lab.com', role: 'guest', password: '123456' },
    guest: { email: 'khach@lab.com', role: 'guest', password: '123456' }
  };

  var A = null, CS = null, ad = null;
  var S = {
    st: 'loading', user: null, M: null, since: null, inited: false, baseline: null,
    subscribed: false, pushing: false, polling: false, retry: 0, lastOk: 0, lastPollAt: 0,
    quotaUntil: 0, err: '', pending: 0, conflicts: 0,
    ready: { rows: false, blocks: false, folders: false },
    remoteSeen: 0, applyT: null, pushT: null, retryT: null, pollT: null, bootT: null,
    reconciling: false, loginShown: false
  };
  var COLS = ['rows', 'blocks', 'folders'];

  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) {
    return A && typeof A.esc === 'function'
      ? A.esc(s == null ? '' : s)
      : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
  }
  function clone(o) {
    try { return JSON.parse(JSON.stringify(o)); } catch (e) { return o; }
  }
  function emitEvent(name, detail) {
    try {
      window.dispatchEvent(new CustomEvent(name, { detail: detail }));
    } catch (e) {
      try {
        var ev = document.createEvent('Event');
        ev.initEvent(name, true, true);
        window.dispatchEvent(ev);
      } catch (_) {}
    }
  }

  function isQuotaError(e) {
    var code = String((e && e.code) || '');
    var msg = String((e && e.message) || e || '');
    return code.indexOf('resource-exhausted') >= 0 || /quota exceeded|resource-exhausted/i.test(msg);
  }

  function isQuotaPaused() {
    return Date.now() < (S.quotaUntil || 0);
  }

  function tripQuotaGuard(e) {
    var cooldown = Number(CS && CS.quotaCooldownMs) || QUOTA_COOLDOWN_MS;
    S.quotaUntil = Math.max(S.quotaUntil || 0, Date.now() + cooldown);
    S.err = 'Hết hạn ngạch Firestore (Quota exceeded). Tạm dừng đồng bộ đến ' + new Date(S.quotaUntil).toLocaleTimeString('vi-VN') + '.';
    clearTimeout(S.pushT);
    clearTimeout(S.retryT);
    stopSub();
    setState('error');
    if (A && typeof A.toast === 'function' && !tripQuotaGuard._toasted) {
      tripQuotaGuard._toasted = true;
      A.toast('⚠ Firestore hết quota: tạm dừng tự động đồng bộ 15 phút để tránh lặp lỗi.', 4500);
    }
    return e;
  }

  function normSrc(val, fallback) {
    if (A && typeof A.normalizeSource === 'function') return A.normalizeSource(val, fallback || DEFAULT_SOURCE);
    var def = fallback || DEFAULT_SOURCE;
    if (!val) return def;
    var raw = String(val).trim();
    var hit = SOURCE_OPTIONS.filter(function (x) { return x.toLowerCase() === raw.toLowerCase(); })[0];
    return hit || def;
  }

  function normVec(v, fallbackSrc) {
    var src = normSrc(fallbackSrc || (Array.isArray(v) ? v[0] : ''), DEFAULT_SOURCE);
    var arr = Array.isArray(v) ? v.slice() : [];
    var hasSrcFirst = arr.length >= 7 && SOURCE_OPTIONS.some(function (opt) {
      return opt.toLowerCase() === String(arr[0] || '').trim().toLowerCase();
    });
    if (hasSrcFirst) {
      return [
        src,
        String(arr[1] != null && arr[1] !== '' ? arr[1] : '1'),
        String(arr[2] || ''),
        String(arr[3] || ''),
        String(arr[4] || ''),
        String(arr[5] || ''),
        String(arr[6] || ''),
        String(arr[7] || '')
      ];
    }
    return [
      src,
      String(arr[0] != null && arr[0] !== '' ? arr[0] : '1'),
      String(arr[2] || ''),
      String(arr[3] || ''),
      String(arr[1] || ''),
      String(arr[4] || ''),
      String(arr[5] || ''),
      String(arr[7] || '')
    ];
  }

  function stable(v) {
    if (v === undefined || v === null) return 'null';
    if (typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
  }

  function hash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, ch;
    for (i = 0; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  function nz(o) { return o && Object.keys(o).length ? o : null; }

  function toMillis(updVal) {
    if (!updVal) return 0;
    if (typeof updVal === 'number') return isFinite(updVal) ? updVal : 0;
    if (typeof updVal.toMillis === 'function') return updVal.toMillis();
    if (typeof updVal.seconds === 'number') return (updVal.seconds * 1000) + Math.floor((updVal.nanoseconds || 0) / 1e6);
    var parsed = Date.parse(updVal);
    return isNaN(parsed) ? 0 : parsed;
  }

  function rowSig(r) {
    var src = normSrc(r && (r.src || (r.v && r.v[0])), DEFAULT_SOURCE);
    var vec = normVec(r && r.v, src);
    var st = String((r && r.status) || vec[7] || '');
    vec[7] = st;
    var folderId = String((r && (r.folderId || r.sid)) || '');
    return hash(stable([
      folderId,
      src,
      vec,
      st,
      nz(r && r.f),
      (r && r.p && r.p.length) ? r.p : null,
      nz(r && r.s)
    ]));
  }

  function blockSig() {
    return hash(stable([STANDARD_COLS]));
  }

  function folderSig(f) {
    return hash(stable([
      String((f && f.parentId) || ''),
      String((f && f.id) || ''),
      String((f && f.label) || ''),
      String((f && f.icon) || '📄')
    ]));
  }

  function enc(key) { return encodeURIComponent(key); }

  function resolveSyncConfig() {
    var appCfg = (A && A.CFG) || window.APP_CONFIG || {};
    var fromAppSync = (appCfg && appCfg.sync && typeof appCfg.sync === 'object') ? appCfg.sync : {};
    var fromGlobalSync = (window.LAB_SYNC_CONFIG && typeof window.LAB_SYNC_CONFIG === 'object') ? window.LAB_SYNC_CONFIG : {};
    var merged = Object.assign({}, fromAppSync, fromGlobalSync);

    var rawFb = merged.firebase || appCfg.firebase || window.FIREBASE_CONFIG || window.firebaseConfig || null;
    var fbCfg = Object.assign({}, DEFAULT_FIREBASE_CONFIG, (rawFb && typeof rawFb === 'object') ? rawFb : {});

    if (merged.server && merged.server.url && !rawFb) {
      merged.provider = 'server';
    } else {
      merged.firebase = fbCfg;
      merged.provider = 'firebase';
    }

    if (!merged.workspace) {
      merged.workspace = (appCfg && appCfg.sync && appCfg.sync.workspace) || fbCfg.projectId || 'lab-xvt';
    }
    return merged;
  }

  function ws() {
    var c = CS || resolveSyncConfig();
    return (c && c.workspace) || 'lab-xvt';
  }
  function metaKey() { return ((A && A.CFG && A.CFG.storageKey) || 'vat-tu-tai-san-lab-v2') + ':sync:' + ws(); }

  function loadMeta() {
    try {
      var m = JSON.parse(localStorage.getItem(metaKey()) || 'null');
      if (m && typeof m === 'object') return m;
    } catch (e) { }
    return null;
  }

  function saveMeta() {
    try {
      localStorage.setItem(metaKey(), JSON.stringify({
        ver: (A && A.DATA && A.DATA.meta && A.DATA.meta.version) || '',
        since: S.since,
        M: S.M,
        inited: S.inited,
        lastOk: S.lastOk
      }));
    } catch (e) { }
  }

  function enabled() {
    var c = resolveSyncConfig();
    CS = c;
    if (c.provider === 'off' || c.autoSync === false) return false;
    return !!((c.firebase && c.firebase.projectId) || (c.server && c.server.url));
  }

  function deviceId() {
    var k = ((A && A.CFG && A.CFG.storageKey) || 'vat-tu-tai-san-lab-v2') + ':device', v = null;
    try {
      v = localStorage.getItem(k);
      if (!v) {
        v = 'd' + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(k, v);
      }
    } catch (e) { v = 'dx'; }
    return v;
  }

  function buildBaseline() {
    var rows = new Map(), blocks = new Set();
    var sheets = (A && A.DATA && A.DATA.sheets) || [];
    sheets.forEach(function (s) {
      (s.blocks || []).forEach(function (b, bi) {
        blocks.add(s.id + '|' + b.title);
        (b.rows || []).forEach(function (r) {
          rows.set(s.id + ':' + bi + ':' + r.r, { sid: s.id, bt: b.title, sig: rowSig(r) });
        });
      });
    });
    return { rows: rows, blocks: blocks };
  }

  function localRows() {
    var m = new Map();
    var sheets = (A && A.ST && A.ST.sheets) || [];
    sheets.forEach(function (s) {
      (s.blocks || []).forEach(function (b, bi) {
        (b.rows || []).forEach(function (r) {
          if (r.i) m.set(r.i, { s: s, b: b, bi: bi, row: r });
        });
      });
    });
    return m;
  }

  function localFolders() {
    var out = new Map();
    var map = (A && A.ST && A.ST.customFolders) || {};
    Object.keys(map).forEach(function (pid) {
      var arr = Array.isArray(map[pid]) ? map[pid] : [];
      arr.forEach(function (item) {
        if (!item || !item.id) return;
        out.set(item.id, {
          id: item.id,
          parentId: pid,
          label: item.label || item.id,
          icon: item.icon || '📄'
        });
      });
    });
    return out;
  }

  function rowData(e) {
    var r = e.row;
    var src = normSrc(r.src || (r.v && r.v[0]), DEFAULT_SOURCE);
    var vec = normVec(r.v, src);
    var st = String(r.status || vec[7] || '');
    vec[7] = st;
    var folderId = r.folderId || e.s.id || '';
    return {
      rid: r.i,
      sid: folderId || e.s.id,
      folderId: folderId,
      _manualMoved: !!(r._manualMoved || folderId),
      bt: e.b.title,
      r: r.r || 0,
      ct: r.ct || 0,
      src: src,
      status: st,
      v: vec,
      f: nz(r.f),
      p: (r.p && r.p.length) ? r.p.slice() : null,
      s: nz(r.s),
      del: false
    };
  }

  function computeOps() {
    if (!S.baseline || !S.M || !A || !A.ST) return [];
    var ops = [], base = S.baseline, lr = localRows(), lf = localFolders(), M = S.M;

    if (!M.folders) M.folders = {};
    if (!M.rows) M.rows = {};
    if (!M.blocks) M.blocks = {};

    lf.forEach(function (fObj, fid) {
      var sig = folderSig(fObj);
      if (M.folders[fid] !== sig) {
        ops.push({
          col: 'folders',
          key: fid,
          sig: sig,
          data: {
            id: fObj.id,
            parentId: fObj.parentId,
            label: fObj.label,
            icon: fObj.icon,
            del: false
          }
        });
      }
    });

    var delMap = (A.ST && A.ST.deletedFolders) || {};
    Object.keys(delMap).forEach(function (fid) {
      if (!lf.has(fid) && M.folders[fid] !== 'DEL') {
        var df = delMap[fid] || {};
        ops.push({
          col: 'folders',
          key: fid,
          sig: 'DEL',
          data: {
            id: fid,
            parentId: df.parentId || '',
            label: df.label || fid,
            icon: '📄',
            del: true
          }
        });
      }
    });

    Object.keys(M.folders).forEach(function (fid) {
      if (!lf.has(fid) && M.folders[fid] !== 'DEL') {
        ops.push({
          col: 'folders',
          key: fid,
          sig: 'DEL',
          data: {
            id: fid,
            parentId: '',
            label: fid,
            icon: '📄',
            del: true
          }
        });
      }
    });

    lr.forEach(function (e, rid) {
      var sig = rowSig(e.row), last = M.rows[rid];
      var need = last !== undefined ? last !== sig : (!base.rows.has(rid) || base.rows.get(rid).sig !== sig);
      if (need) ops.push({ col: 'rows', key: rid, sig: sig, data: rowData(e) });
    });

    base.rows.forEach(function (b, rid) {
      if (!lr.has(rid) && M.rows[rid] !== 'DEL') {
        ops.push({ col: 'rows', key: rid, sig: 'DEL', data: { rid: rid, sid: b.sid, bt: b.bt, del: true } });
      }
    });

    Object.keys(M.rows).forEach(function (rid) {
      if (!lr.has(rid) && !base.rows.has(rid) && M.rows[rid] !== 'DEL') {
        ops.push({ col: 'rows', key: rid, sig: 'DEL', data: { rid: rid, sid: '', bt: '', del: true } });
      }
    });

    (A.ST.sheets || []).forEach(function (s) {
      (s.blocks || []).forEach(function (b) {
        var key = s.id + '|' + b.title;
        if (base.blocks.has(key)) return;
        var sig = blockSig(b);
        if (M.blocks[key] !== sig) {
          ops.push({
            col: 'blocks',
            key: key,
            sig: sig,
            data: { sid: s.id, title: b.title, cols: STANDARD_COLS.slice(), ord: b.ord || 0, del: false }
          });
        }
      });
    });

    return ops;
  }

  function applyRoleUI() {
    var currentRole = localStorage.getItem('lab_user_role');
    var isGuest = currentRole === 'guest';
    var btnEdit = $('#btnEdit');
    if (btnEdit) btnEdit.style.display = isGuest ? 'none' : '';

    document.querySelectorAll('#main button, #main .tbtn').forEach(function (el) {
      var text = (el.textContent || '').toLowerCase();
      var idClass = ((el.id || '') + ' ' + (el.className || '')).toLowerCase();
      var isWriteAction = (text.includes('thêm') || text.includes('xoá') || text.includes('xóa') || text.includes('chuyển') || idClass.includes('admin')) && !text.includes('xem');
      if (!isWriteAction) return;

      if (isGuest) {
        el.style.opacity = '0.35';
        el.style.pointerEvents = 'none';
        el.setAttribute('aria-disabled', 'true');
        el.title = 'Tài khoản Khách chỉ có quyền xem.';
      } else if (el.getAttribute('aria-disabled') === 'true') {
        el.style.opacity = '';
        el.style.pointerEvents = '';
        el.removeAttribute('aria-disabled');
        if (el.title === 'Tài khoản Khách chỉ có quyền xem.') el.title = '';
      }
    });
  }

  function setState(st) {
    if (st !== 'loading') {
      clearTimeout(S.bootT);
      S.bootT = null;
    }
    S.st = st === 'off' ? 'login' : st;
    var b = $('#btnSync');
    if (b) {
      var map = {
        login: ['🔒', 'Đăng nhập', 'login'],
        syncing: ['🔄', 'Đang đồng bộ…', 'syncing'],
        ok: ['☁✓', 'Đã đồng bộ', 'ok'],
        offline: ['⚠', 'Chờ mạng', 'bad'],
        error: ['⚠', isQuotaPaused() ? 'Tạm dừng quota' : 'Lỗi đồng bộ', 'bad'],
        loading: ['🔄', 'Đang kết nối…', 'syncing']
      };
      var m = map[S.st] || map.loading;
      var n = S.pending > 0 && (S.st === 'offline' || S.st === 'error') ? ' (' + S.pending + ')' : '';
      b.className = 'btn ghost sync-' + m[2];
      b.innerHTML = '<i>' + m[0] + '</i> <span>' + m[1] + n + '</span>';
      b.title = 'Đồng bộ: ' + m[1] + (S.lastOk ? ' – lần cuối ' + new Date(S.lastOk).toLocaleTimeString('vi-VN') : '') + (S.err ? '\n' + S.err : '');
    }
    var p = $('#syncPanel');
    if (p) renderPanel();
    applyRoleUI();
    emitEvent('sync:status', { state: S.st, user: S.user, lastOk: S.lastOk, err: S.err, quotaPaused: isQuotaPaused() });
  }

  function schedule(delay) {
    var debounce = delay == null ? (Number(CS && CS.debounceMs) || 800) : delay;
    if (debounce < 250) debounce = 250;
    if (!A || !ad || !S.user || isQuotaPaused()) return;
    if (!S.inited && S.ready.rows && S.ready.blocks && S.ready.folders) {
      S.inited = true;
      saveMeta();
    }
    clearTimeout(S.pushT);
    S.pushT = setTimeout(function () {
      if (!S.inited) S.inited = true;
      push();
    }, debounce);
  }

  function push() {
    if (localStorage.getItem('lab_user_role') === 'guest') return Promise.resolve();
    if (S.pushing || !ad || !S.user || isQuotaPaused()) return Promise.resolve();

    var ops = computeOps();
    S.pending = ops.length;
    if (!ops.length) {
      if (S.st !== 'loading') setState('ok');
      return Promise.resolve();
    }

    S.pushing = true;
    setState('syncing');
    var chunks = [];
    for (var i = 0; i < ops.length; i += 250) chunks.push(ops.slice(i, i + 250));

    return chunks.reduce(function (p, ch) {
      return p.then(function () {
        return ad.commit(ch.map(function (o) {
          return { col: o.col, id: enc(o.key), data: o.data };
        })).then(function () {
          ch.forEach(function (o) {
            if (!S.M[o.col]) S.M[o.col] = {};
            S.M[o.col][o.key] = o.sig;
            if (o.col === 'folders' && o.sig === 'DEL' && A && A.ST && A.ST.deletedFolders) {
              delete A.ST.deletedFolders[o.key];
            }
          });
          saveMeta();
        });
      });
    }, Promise.resolve()).then(function () {
      S.pushing = false;
      S.retry = 0;
      S.quotaUntil = 0;
      tripQuotaGuard._toasted = false;
      S.lastOk = Date.now();
      S.err = '';
      S.pending = 0;
      S.inited = true;
      if (A && A.ST) {
        A.ST.dirty = false;
        var dirtyEl = $('#dirty');
        if (dirtyEl) dirtyEl.hidden = true;
        if (A.saveLocal) A.saveLocal();
      }
      saveMeta();
      setState('ok');
      emitEvent('sync:updated', { direction: 'push', at: S.lastOk });
      if (computeOps().length) schedule(900);
    }).catch(function (e) {
      S.pushing = false;
      S.pending = ops.length;
      if (isQuotaError(e)) {
        tripQuotaGuard(e);
        return;
      }
      S.err = ad.errText ? ad.errText(e) : String((e && e.message) || e);
      setState(navigator.onLine === false ? 'offline' : 'error');
      retryLater();
    });
  }

  function pushNow() {
    S.quotaUntil = 0;
    tripQuotaGuard._toasted = false;
    return push();
  }

  function pullNow(forceFull) {
    if (!ad || !S.user || typeof ad.pollNow !== 'function') return;
    if (!forceFull && isQuotaPaused()) return;
    var now = Date.now();
    if (!forceFull && S.polling) return;
    if (!forceFull && (now - S.lastPollAt) < MIN_POLL_GAP_MS) return;
    S.lastPollAt = now;
    ad.pollNow(onDocs, !!forceFull);
  }

  function active() { return !!(ad && S.user && S.subscribed && !isQuotaPaused()); }

  function retryLater() {
    if (isQuotaPaused()) return;
    clearTimeout(S.retryT);
    S.retry++;
    var wait = Math.min(120000, 5000 * Math.pow(2, Math.min(S.retry, 4)));
    S.retryT = setTimeout(function () { push(); }, wait);
  }

  function ensureBlock(sid, title) {
    var s = A.sheetById(sid);
    if (!s) return null;
    if (!Array.isArray(s.blocks)) s.blocks = [];
    for (var i = 0; i < s.blocks.length; i++) {
      if (s.blocks[i].title === title) {
        s.blocks[i].cols = STANDARD_COLS.slice();
        return s.blocks[i];
      }
    }
    var b = { title: title, hr: 0, cols: STANDARD_COLS.slice(), rows: [], ord: 0 };
    s.blocks.push(b);
    return b;
  }

  function sortRuntimeBlocks(s) {
    var base = (S.baseline && S.baseline.blocks) || new Set(), keep = [], rt = [];
    s.blocks.forEach(function (b) { (base.has(s.id + '|' + b.title) ? keep : rt).push(b); });
    rt.sort(function (a, b) { return (a.ord || 0) - (b.ord || 0) || (a.title < b.title ? -1 : 1); });
    s.blocks.length = 0;
    keep.concat(rt).forEach(function (b) { s.blocks.push(b); });
  }

  function placeNew(b, row) {
    var k = b.rows.length;
    while (k > 0 && b.rows[k - 1].ct && row.ct && b.rows[k - 1].ct > row.ct) k--;
    b.rows.splice(k, 0, row);
  }

  function applyRow(d) {
    var data = d.data || {}, rid = data.rid || d.id;
    if (!rid) return false;
    if (!S.M) S.M = { rows: {}, blocks: {}, folders: {} };
    if (!S.M.rows) S.M.rows = {};

    var rs = data.del ? 'DEL' : rowSig(data);
    var idx = localRows(), cur = idx.get(rid);
    var ls = cur ? rowSig(cur.row) : 'DEL';
    var last = S.M.rows[rid], base = S.baseline && S.baseline.rows && S.baseline.rows.get(rid);
    var dirty = last !== undefined ? last !== ls : (base ? base.sig !== ls : ls !== 'DEL');

    if (rs === ls) { S.M.rows[rid] = rs; return false; }
    if (dirty && S.inited && S.pushing) { S.conflicts++; return false; }

    if (rs === 'DEL') {
      if (cur) {
        var k = cur.b.rows.indexOf(cur.row);
        if (k >= 0) cur.b.rows.splice(k, 1);
      }
      S.M.rows[rid] = 'DEL';
      return true;
    }

    var src = normSrc(data.src || (data.v && data.v[0]), DEFAULT_SOURCE);
    var vec = normVec(data.v, src);
    var st = String(data.status || vec[7] || '');
    vec[7] = st;
    var folderId = data.folderId || data.sid || '';

    if (cur) {
      var r = cur.row;
      r.src = src;
      r.status = st;
      r.v = vec;
      if (folderId) {
        r.folderId = folderId;
        r._manualMoved = true;
      }
      delete r.c; delete r.x; delete r.n;
      ['f', 's'].forEach(function (k) { if (nz(data[k])) r[k] = clone(data[k]); else delete r[k]; });
      if (data.p && data.p.length) r.p = data.p.slice(); else delete r.p;
      if (A.touch) A.touch(r);
    } else {
      var sid = folderId || data.sid || (A.ST && A.ST.sheets && A.ST.sheets[0] && A.ST.sheets[0].id);
      var b = ensureBlock(sid, data.bt || sid);
      if (!b) return false;
      var row = {
        r: data.r || 0,
        i: rid,
        ct: data.ct || 0,
        folderId: sid,
        _manualMoved: true,
        src: src,
        status: st,
        v: vec
      };
      if (nz(data.f)) row.f = clone(data.f);
      if (nz(data.s)) row.s = clone(data.s);
      if (data.p && data.p.length) row.p = data.p.slice();
      placeNew(b, row);
    }
    S.M.rows[rid] = rs;
    return true;
  }

  function applyBlock(d) {
    var data = d.data || {};
    if (data.del || !data.sid) return false;
    var s = A.sheetById(data.sid);
    if (!s) return false;
    if (!S.M) S.M = { rows: {}, blocks: {}, folders: {} };
    if (!S.M.blocks) S.M.blocks = {};

    var key = data.sid + '|' + data.title, b = null, i;
    for (i = 0; i < s.blocks.length; i++) if (s.blocks[i].title === data.title) b = s.blocks[i];
    var changed = false;
    if (!b) {
      b = { title: data.title, hr: 0, cols: STANDARD_COLS.slice(), rows: [], ord: data.ord || 0 };
      s.blocks.push(b);
      changed = true;
    } else if (blockSig(b) !== blockSig(data) || (data.ord && b.ord !== data.ord)) {
      b.cols = STANDARD_COLS.slice();
      b.ord = data.ord || b.ord;
      changed = true;
    }
    sortRuntimeBlocks(s);
    S.M.blocks[key] = blockSig(data);
    return changed;
  }

  function applyFolder(d) {
    var data = d.data || {};
    var fid = data.id || d.id;
    if (!fid) return false;
    if (!S.M) S.M = { rows: {}, blocks: {}, folders: {} };
    if (!S.M.folders) S.M.folders = {};
    if (!A.ST.customFolders) A.ST.customFolders = {};

    var pid = data.parentId || 'thiet-bi-ip';
    var arr = Array.isArray(A.ST.customFolders[pid]) ? A.ST.customFolders[pid] : [];
    var idx = arr.findIndex(function (x) { return x && x.id === fid; });

    if (data.del) {
      var removed = false;
      if (idx >= 0) {
        arr.splice(idx, 1);
        if (arr.length) A.ST.customFolders[pid] = arr;
        else delete A.ST.customFolders[pid];
        removed = true;
      } else {
        Object.keys(A.ST.customFolders).forEach(function (k) {
          var list = Array.isArray(A.ST.customFolders[k]) ? A.ST.customFolders[k] : [];
          var i2 = list.findIndex(function (x) { return x && x.id === fid; });
          if (i2 >= 0) {
            list.splice(i2, 1);
            if (list.length) A.ST.customFolders[k] = list;
            else delete A.ST.customFolders[k];
            removed = true;
          }
        });
      }
      if (A.ST.deletedFolders) delete A.ST.deletedFolders[fid];
      S.M.folders[fid] = 'DEL';
      return removed;
    }

    var folderObj = {
      id: fid,
      label: data.label || fid,
      icon: data.icon || '📄',
      isCustom: true,
      isDynamicGroup: true,
      allowCreate: true
    };
    var nextSig = folderSig({
      id: folderObj.id,
      parentId: pid,
      label: folderObj.label,
      icon: folderObj.icon
    });

    if (idx >= 0) {
      var prevSig = folderSig({
        id: arr[idx].id,
        parentId: pid,
        label: arr[idx].label,
        icon: arr[idx].icon
      });
      if (prevSig === nextSig && S.M.folders[fid] === nextSig) return false;
      arr[idx] = Object.assign({}, arr[idx], folderObj);
    } else {
      arr.push(folderObj);
    }
    A.ST.customFolders[pid] = arr;
    S.M.folders[fid] = nextSig;
    return true;
  }

  function onDocs(col, docs) {
    if (COLS.indexOf(col) < 0 || !Array.isArray(docs)) return;
    if (!S.since || typeof S.since !== 'object') {
      S.since = { rows: 0, blocks: 0, folders: 0 };
    }
    var changed = 0, maxUpd = S.since[col] || 0, maxDocUpd = 0;
    var sortedDocs = docs.slice().sort(function (a, b) { return toMillis(a && a.upd) - toMillis(b && b.upd); });
    sortedDocs.forEach(function (d) {
      S.remoteSeen++;
      var u = toMillis(d && d.upd);
      if (u > maxDocUpd) maxDocUpd = u;
      var ok = false;
      if (col === 'rows') ok = applyRow(d);
      else if (col === 'blocks') ok = applyBlock(d);
      else if (col === 'folders') ok = applyFolder(d);
      if (ok) changed++;
    });
    if (maxDocUpd > maxUpd) S.since[col] = maxDocUpd;
    S.lastOk = Date.now();
    S.quotaUntil = 0;
    tripQuotaGuard._toasted = false;
    saveMeta();

    if (changed) {
      S.changed = (S.changed || 0) + changed;
      if (A && A.ST) {
        A.ST.dirty = false;
        A.ST.updatedAt = Date.now();
      }
      if (A && typeof A.refresh === 'function') {
        A.refresh({
          sheets: A.ST ? A.ST.sheets : undefined,
          customFolders: A.ST ? A.ST.customFolders : undefined,
          deletedFolders: A.ST ? A.ST.deletedFolders : undefined,
          slips: A.ST ? A.ST.slips : undefined,
          updatedAt: Date.now()
        });
      } else if (A && A.saveLocal) {
        A.saveLocal();
      }
      safeRender();
      emitEvent('sync:updated', { direction: 'pull', col: col, changed: changed, at: Date.now() });
      if (S.inited && A && A.toast) {
        A.toast('☁ Đã đồng bộ ' + changed + ' thay đổi từ thiết bị khác', 2500);
      }
    }
    if (!S.ready[col]) {
      S.ready[col] = true;
      maybeReconcile();
    }
    if (S.st === 'loading' && S.ready.rows && S.ready.blocks && S.ready.folders) {
      setState('ok');
    }
    if (S.inited && !S.pushing && !isQuotaPaused() && computeOps().length) {
      schedule(900);
    }
  }

  function safeRender() {
    clearTimeout(S.applyT);
    S.applyT = setTimeout(function tryRender() {
      var ae = document.activeElement;
      if (ae && ae.closest && ae.closest('#main') && (ae.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) {
        S.applyT = setTimeout(tryRender, 1500);
        return;
      }
      if (A && typeof A.refresh === 'function') {
        A.refresh({
          sheets: A.ST ? A.ST.sheets : undefined,
          customFolders: A.ST ? A.ST.customFolders : undefined,
          deletedFolders: A.ST ? A.ST.deletedFolders : undefined,
          slips: A.ST ? A.ST.slips : undefined,
          updatedAt: (A.ST && A.ST.updatedAt) || Date.now()
        });
      }
      applyRoleUI();
    }, 150);
  }

  function maybeReconcile() {
    if (S.inited || S.reconciling || !(S.ready.rows && S.ready.blocks && S.ready.folders)) return;
    S.reconciling = true;
    var ops = computeOps(), hasRemote = S.remoteSeen > 0;
    if (ops.length && hasRemote && localStorage.getItem('lab_user_role') !== 'guest') {
      var merge = confirm(
        'Thiết bị này đang có ' + ops.length + ' thay đổi chưa đồng bộ, trong khi đám mây đã có dữ liệu.\n\n' +
        'OK  = GỘP: giữ thay đổi của thiết bị này và đẩy lên đám mây\n' +
        'Hủy = BỎ dữ liệu trên thiết bị này, dùng dữ liệu của đám mây'
      );
      if (!merge) {
        discardLocalAndResync();
        return;
      }
    }
    S.inited = true;
    S.reconciling = false;
    S.lastOk = Date.now();
    S.err = '';
    saveMeta();
    if (S.st === 'loading') setState(ops.length ? 'syncing' : 'ok');
    push();
  }

  function discardLocalAndResync() {
    stopSub();
    if (A && A.resetToBaseline) A.resetToBaseline();
    S.M = { rows: {}, blocks: {}, folders: {} };
    S.since = { rows: 0, blocks: 0, folders: 0 };
    S.ready = { rows: false, blocks: false, folders: false };
    S.remoteSeen = 0;
    S.reconciling = false;
    S.inited = true;
    saveMeta();
    if (A && A.saveLocal) A.saveLocal();
    if (A && A.refresh) A.refresh();
    startSub();
  }

  function startPollLoop() {
    clearInterval(S.pollT);
    var ms = Number(CS && CS.pollIntervalMs) || 60000;
    if (ms < 30000) ms = 30000;
    S.pollT = setInterval(function () {
      if (isQuotaPaused()) return;
      if (!document.hidden && ad && S.user && S.subscribed && !S.pushing && !S.polling && typeof ad.pollNow === 'function') {
        pullNow(false);
      }
    }, ms);
  }

  function stopPollLoop() {
    clearInterval(S.pollT);
    S.pollT = null;
  }

  function startSub() {
    if (!ad || S.subscribed || isQuotaPaused()) return;
    S.subscribed = true;
    setState('loading');
    startPollLoop();
    ad.subscribe(
      S.since,
      onDocs,
      function (e) {
        if (isQuotaError(e)) {
          tripQuotaGuard(e);
          return;
        }
        S.err = ad.errText ? ad.errText(e) : String((e && e.message) || e);
        setState(navigator.onLine === false ? 'offline' : 'error');
        if (e && (e.code === 'permission-denied' || e.status === 401)) {
          S.subscribed = false;
          stopSub();
          setState('login');
        }
      },
      function () {
        S.lastOk = Date.now();
        if (S.st === 'loading' || S.st === 'error' || S.st === 'offline') {
          S.err = '';
          setState(S.pending ? 'syncing' : 'ok');
        }
        saveMeta();
      }
    );
  }

  function stopSub() {
    stopPollLoop();
    try { if (ad && ad.unsubscribe) ad.unsubscribe(); } catch (e) { }
    S.subscribed = false;
  }

  function onUser(u) {
    S.user = u;
    if (!u) {
      stopSub();
      setState('login');
      if (!S.loginShown) {
        S.loginShown = true;
        openPanel();
      }
      return;
    }
    S.err = '';
    startSub();
    if (!isQuotaPaused()) {
      schedule(900);
    }
    if ($('#syncPanel')) renderPanel();
    applyRoleUI();
  }

  function fbErr(e) {
    if (isQuotaError(e)) return 'Hết hạn ngạch Firestore (Quota exceeded) – tạm dừng tự động đồng bộ.';
    var c = (e && (e.code || e.message)) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return 'Sai tên đăng nhập hoặc mật khẩu.';
    if (/too-many-requests/.test(c)) return 'Đăng nhập sai quá nhiều lần – hãy thử lại sau ít phút.';
    if (/network-request-failed|unavailable|offline/.test(c)) return 'Không có kết nối tới máy chủ Firebase.';
    if (/permission-denied/.test(c)) return 'Không có quyền truy cập dữ liệu.';
    return String(c || 'lỗi không rõ');
  }

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var t = setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error((label || 'Kết nối') + ' quá thời gian (' + Math.round(ms / 1000) + 's).'));
      }, ms);
      Promise.resolve(promise).then(
        function (val) {
          if (done) return;
          done = true;
          clearTimeout(t);
          resolve(val);
        },
        function (err) {
          if (done) return;
          done = true;
          clearTimeout(t);
          reject(err);
        }
      );
    });
  }

  function getAuthUsersMap() {
    var cfgUsers = (A && A.CFG && A.CFG.authUsers) || (CS && CS.authUsers) || window.LAB_AUTH_USERS || {};
    return Object.assign({}, DEFAULT_AUTH_USERS, cfgUsers);
  }

  function firebaseAdapter() {
    var cfg = CS.firebase || DEFAULT_FIREBASE_CONFIG;
    var base = CS.sdkBase || 'https://www.gstatic.com/firebasejs/10.12.2/';
    var auth = null, db = null, FS = null, AU = null, unsubs = [];

    function buildColQuery(name, sinceMs, forceFull) {
      var colRef = FS.collection(db, 'workspaces', ws(), name);
      if (!forceFull && sinceMs && sinceMs > 2000) {
        return FS.query(colRef, FS.where('upd', '>=', FS.Timestamp.fromMillis(sinceMs - 2000)));
      }
      return FS.query(colRef);
    }

    var o = {
      name: 'firebase',
      needsEmail: false,
      errText: fbErr,
      init: function (cb) {
        return withTimeout(
          Promise.all([
            import(base + 'firebase-app.js'),
            import(base + 'firebase-auth.js'),
            import(base + 'firebase-firestore.js')
          ]),
          10000,
          'Tải thư viện Firebase'
        ).then(function (m) {
          var app = m[0].getApps().length ? m[0].getApp() : m[0].initializeApp(cfg);
          AU = m[1];
          FS = m[2];
          auth = AU.getAuth(app);
          db = FS.getFirestore(app);

          var authResolved = false;
          var authFallbackT = setTimeout(function () {
            if (!authResolved) {
              authResolved = true;
              cb(null);
            }
          }, 5000);

          AU.onAuthStateChanged(auth, function (u) {
            authResolved = true;
            clearTimeout(authFallbackT);
            if (u) {
              var savedUser = localStorage.getItem('lab_username') || u.email || 'admin';
              if (!localStorage.getItem('lab_username')) localStorage.setItem('lab_username', savedUser);
              if (!localStorage.getItem('lab_user_role')) localStorage.setItem('lab_user_role', 'admin');
              cb({ id: u.uid, name: savedUser });
              setTimeout(applyRoleUI, 200);
            } else {
              cb(null);
            }
          }, function () {
            authResolved = true;
            clearTimeout(authFallbackT);
            cb(null);
          });
        });
      },
      signIn: function (usernameInput, pw) {
        var username = usernameInput.trim().toLowerCase();
        var authUsers = getAuthUsersMap();
        var userInfo = authUsers[username];

        if (!userInfo) {
          return Promise.reject(new Error("Tên đăng nhập không tồn tại! Chỉ dùng 'admin' hoặc 'khach'."));
        }

        var passwordToUse = pw || userInfo.password || '';
        localStorage.setItem('lab_user_role', userInfo.role);
        localStorage.setItem('lab_username', username);

        return withTimeout(
          AU.signInWithEmailAndPassword(auth, userInfo.email, passwordToUse),
          12000,
          'Đăng nhập'
        );
      },
      signOut: function () {
        localStorage.removeItem('lab_user_role');
        localStorage.removeItem('lab_username');
        return AU.signOut(auth).then(function () {
          location.reload();
        });
      },
      subscribe: function (since, onDocsCb, onErr, onOk) {
        o.unsubscribe();
        if (isQuotaPaused()) return;
        COLS.forEach(function (name) {
          var sinceMs = (since && since[name]) || 0;
          var q = buildColQuery(name, sinceMs, false);

          unsubs.push(FS.onSnapshot(q, function (snap) {
            var docs = [];
            snap.docChanges().forEach(function (ch) {
              if (ch.type === 'removed') return;
              var d = ch.doc;
              if (d.metadata && d.metadata.hasPendingWrites) return;
              var data = d.data();
              var u = toMillis(data && data.upd) || Date.now();
              docs.push({ id: d.id, data: data, upd: u });
            });
            onDocsCb(name, docs);
            if (onOk) onOk();
          }, onErr));
        });
      },
      pollNow: function (onDocsCb, forceFull) {
        var handler = typeof onDocsCb === 'function' ? onDocsCb : onDocs;
        if (!db || typeof handler !== 'function' || S.polling) return;
        S.polling = true;
        var pending = COLS.length;
        var doneOne = function () {
          pending--;
          if (pending <= 0) S.polling = false;
        };
        COLS.forEach(function (name) {
          var sinceMs = (S.since && S.since[name]) || 0;
          var q = buildColQuery(name, sinceMs, !!forceFull);
          FS.getDocs(q).then(function (snap) {
            var docs = [];
            snap.forEach(function (d) {
              var data = d.data();
              var u = toMillis(data && data.upd) || Date.now();
              docs.push({ id: d.id, data: data, upd: u });
            });
            handler(name, docs);
            doneOne();
          }).catch(function (e) {
            doneOne();
            if (isQuotaError(e)) tripQuotaGuard(e);
          });
        });
      },
      unsubscribe: function () {
        unsubs.forEach(function (u) { try { u(); } catch (e) { } });
        unsubs = [];
      },
      commit: function (ops) {
        if (localStorage.getItem('lab_user_role') === 'guest') {
          return Promise.reject(new Error('Tài khoản khách không có quyền ghi dữ liệu.'));
        }
        if (isQuotaPaused()) {
          return Promise.reject(new Error('Đang tạm dừng ghi do hết quota Firestore.'));
        }
        var batch = FS.writeBatch(db), by = deviceId();
        ops.forEach(function (op) {
          batch.set(
            FS.doc(db, 'workspaces', ws(), op.col, op.id),
            Object.assign({}, op.data, { upd: FS.serverTimestamp(), by: by })
          );
        });
        return withTimeout(batch.commit(), 12000, 'Ghi dữ liệu đồng bộ');
      },
      exists: function (colName, id) {
        return FS.getDoc(FS.doc(db, 'workspaces', ws(), colName, id)).then(function (s) { return s.exists(); });
      }
    };
    return o;
  }

  function lockBody() {
    document.body.classList.toggle(
      'modal-open',
      !!document.querySelector('#mdSync .modal, #mdView .modal')
    );
  }

  function openPanel() {
    var root = $('#mdSync');
    if (!root) {
      var mRoot = $('#modalRoot') || document.body;
      root = document.createElement('div');
      root.id = 'mdSync';
      mRoot.appendChild(root);
      bindPanel();
    }
    root.innerHTML =
      '<div class="modal-back sync-back"><div class="modal modal-sync" role="dialog" aria-modal="true" aria-label="Đồng bộ">' +
      '<div class="modal-head"><h2>☁ Đồng bộ & Phân quyền</h2>' +
      '<button class="modal-x" data-sy="close" aria-label="Đóng">✕</button></div>' +
      '<div class="modal-body" id="syncPanel"></div></div></div>';
    renderPanel();
    lockBody();
  }

  function closePanel() {
    var root = $('#mdSync');
    if (root) root.innerHTML = '';
    lockBody();
    applyRoleUI();
  }

  function when(t) { return t ? new Date(t).toLocaleString('vi-VN') : '—'; }

  function renderPanel() {
    var p = $('#syncPanel');
    if (!p) return;
    var h = '';
    if (!S.user) {
      h = '<p>Đăng nhập bằng tên để đồng bộ giữa các thiết bị (Nhập <b>admin</b> hoặc <b>khach</b>).</p>' +
        '<form id="syLogin" class="sy-form">' +
        '<label class="fld"><span>Tên đăng nhập (admin / khach)</span><input type="text" id="syEmail" autocomplete="username" placeholder="admin" required></label>' +
        '<label class="fld"><span>Mật khẩu</span><input type="password" id="syPass" autocomplete="current-password" placeholder="Admin@123456 hoặc 123456" required></label>' +
        '<div class="sy-err" id="syErr">' + esc(S.err || '') + '</div>' +
        '<div class="sy-btns"><button class="tbtn primary" type="submit">Đăng nhập</button>' +
        '<button class="tbtn" type="button" data-sy="close">Để sau</button></div></form>';
    } else {
      var stMap = {
        loading: 'Đang kết nối…',
        syncing: 'Đang đồng bộ…',
        ok: 'Đã đồng bộ',
        offline: 'Chờ có mạng',
        error: isQuotaPaused() ? 'Tạm dừng do hết quota' : 'Lỗi đồng bộ',
        login: 'Chưa đăng nhập'
      };
      var st = stMap[S.st] || S.st;
      h = '<div class="sy-stat sy-' + (S.st === 'ok' ? 'ok' : 'wait') + '"><b>' + st + '</b>' +
        (S.err ? '<div class="sy-err">' + esc(S.err) + '</div>' : '') + '</div>' +
        '<table class="plain sy-tbl">' +
        '<tr><td>Tài khoản</td><td><b>' + esc(S.user.name || '') + ' (' + esc(localStorage.getItem('lab_user_role') || 'admin') + ')</b></td></tr>' +
        '<tr><td>Lần đồng bộ cuối</td><td>' + when(S.lastOk) + '</td></tr>' +
        '<tr><td>Thay đổi chờ đẩy lên</td><td>' + (S.pending || 0) + '</td></tr>' +
        '</table>' +
        '<div class="sy-btns">' +
        '<button class="tbtn primary" data-sy="now">🔄 Đồng bộ ngay</button>' +
        '<button class="tbtn danger" data-sy="out">Đăng xuất</button>' +
        '<button class="tbtn" data-sy="close">Đóng</button></div>';
    }
    p.innerHTML = h;
  }

  function bindPanel() {
    var root = $('#mdSync');
    if (!root) return;
    root.addEventListener('click', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('modal-back')) {
        closePanel();
        return;
      }
      var b = e.target.closest('[data-sy]');
      if (!b) return;
      var a = b.dataset.sy;
      if (a === 'close') closePanel();
      else if (a === 'now') {
        S.err = '';
        S.retry = 0;
        S.quotaUntil = 0;
        tripQuotaGuard._toasted = false;
        pullNow(false);
        push();
      } else if (a === 'out') {
        if (confirm('Đăng xuất khỏi đồng bộ?')) ad.signOut();
      }
    });
    root.addEventListener('submit', function (e) {
      if (e.target.id !== 'syLogin') return;
      e.preventDefault();
      var em = $('#syEmail') ? $('#syEmail').value.trim() : '';
      var pw = $('#syPass') ? $('#syPass').value : '';
      var err = $('#syErr');
      var btn = e.target.querySelector('button[type=submit]');
      if (err) err.textContent = '';
      if (btn) { btn.disabled = true; btn.textContent = 'Đang đăng nhập…'; }
      Promise.resolve(ad.signIn(em, pw)).then(function () {
        closePanel();
        applyRoleUI();
      }).catch(function (x) {
        if (err) err.textContent = ad.errText ? ad.errText(x) : String(x);
        if (btn) { btn.disabled = false; btn.textContent = 'Đăng nhập'; }
      });
    });
  }

  function init(app) {
    try {
      if (A) return;
      A = app;
      CS = resolveSyncConfig();

      var root = $('#modalRoot') || document.body;
      if (!root.id) {
        var mRoot = document.createElement('div');
        mRoot.id = 'modalRoot';
        root.appendChild(mRoot);
        root = mRoot;
      }
      if (!$('#mdSync')) {
        var d = document.createElement('div');
        d.id = 'mdSync';
        root.appendChild(d);
        bindPanel();
      }

      var btn = $('#btnSync');
      if (btn) btn.addEventListener('click', function () { openPanel(); });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && $('#mdSync .modal') && !$('#mdView .modal')) {
          closePanel();
        }
      });

      window.addEventListener('online', function () {
        if (ad && S.user && !isQuotaPaused()) {
          S.err = '';
          S.retry = 0;
          schedule(900);
          pullNow(false);
        }
      });
      window.addEventListener('offline', function () {
        if (ad && S.user) setState('offline');
      });
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && ad && S.user && !isQuotaPaused()) {
          pullNow(false);
        }
      });

      if (!enabled()) {
        setState('login');
        return;
      }

      S.baseline = buildBaseline();
      var m = loadMeta();
      S.since = (m && m.since && typeof m.since === 'object') ? m.since : { rows: 0, blocks: 0, folders: 0 };
      S.M = (m && m.M && typeof m.M === 'object') ? m.M : { rows: {}, blocks: {}, folders: {} };
      S.inited = m ? !!m.inited : false;
      S.lastOk = (m && Number(m.lastOk)) || 0;
      COLS.forEach(function (c) {
        if (!S.M[c]) S.M[c] = {};
        if (S.since[c] == null) S.since[c] = 0;
      });

      ad = firebaseAdapter();
      setState('loading');

      clearTimeout(S.bootT);
      S.bootT = setTimeout(function () {
        if (S.st === 'loading') {
          if (!S.user) {
            setState('login');
          } else {
            S.lastOk = S.lastOk || Date.now();
            setState('ok');
          }
        }
      }, 12000);

      Promise.resolve(ad.init(onUser)).catch(function (e) {
        if (isQuotaError(e)) {
          tripQuotaGuard(e);
          return;
        }
        S.err = 'Không tải được thư viện đồng bộ: ' + ((e && e.message) || e) + ' (kiểm tra mạng / cấu hình).';
        setState('error');
      });
    } catch (e) {
      S.err = 'Lỗi khởi tạo Sync: ' + ((e && e.message) || e);
      setState('error');
    }
  }

  window.Sync = {
    ver: BUILD,
    init: init,
    schedule: schedule,
    push: push,
    pushNow: pushNow,
    pull: function () { return pullNow(false); },
    pullFull: function () { return pullNow(true); },
    syncNow: function () { return pullNow(false); },
    active: active,
    open: openPanel
  };
})();
