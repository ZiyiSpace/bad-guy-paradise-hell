/* Local profiles and completed-challenge records. No implicit storage access. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else root.OODPlayerStore = factory(root);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  var KEY = 'ood-hell-player-store-v2';
  var LEGACY_KEY = 'ood-hell-save-v1';
  var FORMAT = 'bad-guy-paradise-hell-player-save';
  var DEFAULT_VERSION = 'hell-alpha-first-five-score-v1';
  var MAX_BYTES = 2 * 1024 * 1024;
  var MAX_INT = Number.MAX_SAFE_INTEGER;
  var serial = 0;
  var own = Function.call.bind(Object.prototype.hasOwnProperty);

  function labelText(label) {
    var labels = {
      'generated ID': '\u751f\u6210\u7684ID', 'level ID': '\u5173\u5361ID',
      'profile ID': '\u73a9\u5bb6ID', 'run ID': '\u6311\u6218ID',
      'score version': '\u6210\u7ee9\u7248\u672c', 'run deaths': '\u5931\u8d25\u6b21\u6570',
      'run time': '\u6311\u6218\u7528\u65f6', 'finish timestamp': '\u5b8c\u6210\u65f6\u95f4',
      'timestamp': '\u65f6\u95f4', 'unlocked index': '\u89e3\u9501\u8fdb\u5ea6',
      'current index': '\u5f53\u524d\u5173\u5361', 'current level ID': '\u5f53\u524d\u5173\u5361ID',
      'creation timestamp': '\u521b\u5efa\u65f6\u95f4', 'reset revision': '\u91cd\u7f6e\u7248\u672c',
      'record version': '\u6210\u7ee9\u7248\u672c', 'submitted version': '\u6311\u6218\u7248\u672c',
      'submitted run ID': '\u6311\u6218ID', 'run': '\u6311\u6218\u6210\u7ee9',
      'progress': '\u6e38\u620f\u8fdb\u5ea6', 'profile': '\u73a9\u5bb6\u5b58\u6863',
      'best records': '\u6700\u4f73\u6210\u7ee9', 'store': '\u672c\u673a\u5b58\u6863',
      'import envelope': '\u5bfc\u5165\u6587\u4ef6'
    };
    return labels[label] || label;
  }
  function fail(message) { throw new TypeError(message); }
  function object(value) {
    return value !== null && typeof value === 'object' &&
      !Array.isArray(value) &&
      (Object.getPrototypeOf(value) === Object.prototype ||
       Object.getPrototypeOf(value) === null);
  }
  function safeKey(key) {
    return typeof key === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(key) &&
      key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
  }
  function token(value, label) {
    if (!safeKey(value)) fail(labelText(label) + '\u65e0\u6548');
    return value;
  }
  function integer(value, min, label) {
    if (!Number.isSafeInteger(value) || value < min) fail(labelText(label) + '\u5fc5\u987b\u662f\u6709\u6548\u6574\u6570');
    return value;
  }
  function fields(value, allowed, required, label) {
    if (!object(value)) fail(labelText(label) + '\u683c\u5f0f\u65e0\u6548');
    Object.keys(value).forEach(function (key) {
      if (!safeKey(key) || allowed.indexOf(key) < 0) fail(labelText(label) + '\u542b\u4e0d\u652f\u6301\u7684\u5b57\u6bb5\uff1a' + key);
    });
    required.forEach(function (key) {
      if (!own(value, key)) fail(labelText(label) + '\u7f3a\u5c11\u5b57\u6bb5\uff1a' + key);
    });
  }
  function copy(value) { return JSON.parse(JSON.stringify(value)); }
  function nickname(value) {
    if (typeof value !== 'string') fail('\u6635\u79f0\u5fc5\u987b\u662f\u6587\u5b57');
    var name = value.trim();
    if (!name || name.length > 24 || !name.replace(/[\u200b-\u200f\u2060\ufeff]/g, '') ||
        /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(name) ||
        /[<>]/.test(name)) fail('\u6635\u79f0\u9700\u4e3a1\u81f324\u4e2a\u53ef\u89c1\u5b57\u7b26\uff0c\u4e0d\u80fd\u542b\u63a7\u5236\u5b57\u7b26\u6216\u5c16\u62ec\u53f7');
    return name;
  }
  function bytes(text) {
    var size = 0;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 0x80) size++;
      else if (c < 0x800) size += 2;
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < text.length &&
               text.charCodeAt(i + 1) >= 0xdc00 && text.charCodeAt(i + 1) <= 0xdfff) {
        size += 4; i++;
      } else size += 3;
      if (size > MAX_BYTES) return size;
    }
    return size;
  }
  function parse(text, limit) {
    if (typeof text !== 'string' ||
        (limit !== false && (text.length > MAX_BYTES || bytes(text) > MAX_BYTES))) {
      fail('\u8bf7\u5bfc\u5165\u4e0d\u8d85\u8fc72MB\u7684\u6587\u672c\u5b58\u6863');
    }
    try { return JSON.parse(text); }
    catch (e) { fail('\u5b58\u6863\u4e0d\u662f\u6709\u6548\u7684JSON\u6587\u4ef6'); }
  }
  function randomId(crypto, prefix) {
    try {
      if (crypto && typeof crypto.randomUUID === 'function') {
        return token(prefix + crypto.randomUUID(), 'generated ID');
      }
      if (crypto && typeof crypto.getRandomValues === 'function') {
        var data = new Uint8Array(16);
        crypto.getRandomValues(data);
        return prefix + Array.from(data, function (n) {
          return n.toString(16).padStart(2, '0');
        }).join('');
      }
    } catch (ignored) { /* A local identity is not an authentication credential. */ }
    serial++;
    return prefix + Date.now().toString(36) + '-' + serial.toString(36) + '-' +
      Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  }
  function defaultCrypto() {
    try { return root.crypto || null; } catch (ignored) { return null; }
  }
  function validateRun(value) {
    fields(value, ['runId', 'deaths', 'timeMs', 'finishedAt'],
      ['runId', 'deaths', 'timeMs', 'finishedAt'], 'run');
    return {
      runId: token(value.runId, 'run ID'),
      deaths: integer(value.deaths, 0, 'run deaths'),
      timeMs: integer(value.timeMs, 1, 'run time'),
      finishedAt: integer(value.finishedAt, 0, 'finish timestamp')
    };
  }
  function compare(a, b, kind) {
    var first = kind === 'deaths' ? 'deaths' : 'timeMs';
    var second = kind === 'deaths' ? 'timeMs' : 'deaths';
    return a[first] - b[first] || a[second] - b[second];
  }
  function displayCompare(a, b) {
    return a < b ? -1 : (a > b ? 1 : 0);
  }
  function choose(a, b, kind) {
    if (!a) return b ? copy(b) : null;
    if (!b) return copy(a);
    var cmp = compare(a, b, kind);
    if (!cmp) cmp = displayCompare(a.runId, b.runId) || a.finishedAt - b.finishedAt;
    return copy(cmp <= 0 ? a : b);
  }

  function createStore(options) {
    options = options || {};
    if (!Array.isArray(options.levelIds) || !options.levelIds.length) fail('\u7f3a\u5c11\u5173\u5361ID\u5217\u8868');
    var levelIds = options.levelIds.map(function (id) { return token(id, 'level ID'); });
    var index = Object.create(null);
    levelIds.forEach(function (id, i) {
      if (own(index, id)) fail('\u5173\u5361ID\u91cd\u590d');
      index[id] = i;
    });
    var version = token(own(options, 'scoreVersion') ? options.scoreVersion : DEFAULT_VERSION, 'score version');
    var storage = options.storage || null;
    var crypto = own(options, 'crypto') ? options.crypto : defaultCrypto();
    var now = own(options, 'now') ? options.now : Date.now;
    if (typeof now !== 'function') fail('\u8ba1\u65f6\u5668\u5fc5\u987b\u662f\u51fd\u6570');
    var durable = { persistent: false, error: '', notice: '' };
    var state = { version: 2, activeId: '', profiles: [] };
    var live = null;
    var protectedRaw = null;

    function stamp() { return integer(Math.floor(now()), 0, 'timestamp'); }
    function notice(message) {
      if (durable.notice.indexOf(message) < 0) {
        durable.notice += (durable.notice ? ' ' : '') + message;
      }
    }
    function error(message) { durable.persistent = false; durable.error = message; return false; }
    function emptyProgress() {
      return { unlocked: 0, completed: {}, deaths: {}, muted: false, current: levelIds[0] };
    }
    function countMap(value, completion, strict) {
      if (!object(value)) {
        if (strict) fail('\u8fdb\u5ea6\u6570\u636e\u683c\u5f0f\u65e0\u6548');
        return {};
      }
      var out = {};
      Object.keys(value).forEach(function (id) {
        if (!safeKey(id)) {
          if (strict) fail('\u8fdb\u5ea6\u4e2d\u7684\u5173\u5361ID\u65e0\u6548');
          return;
        }
        if (completion) {
          if (strict && typeof value[id] !== 'boolean') fail('\u901a\u5173\u6807\u8bb0\u65e0\u6548');
          if (value[id] === true || (!strict && value[id])) out[id] = true;
        } else if (Number.isSafeInteger(value[id]) && value[id] >= 0) {
          out[id] = value[id];
        } else if (strict) fail('\u7d2f\u8ba1\u6b7b\u4ea1\u6b21\u6570\u65e0\u6548');
      });
      return out;
    }
    function validateProgress(value, strict, runtime) {
      if (strict) fields(value, ['unlocked', 'completed', 'deaths', 'muted', 'current'],
        ['unlocked', 'completed', 'deaths', 'muted', 'current'], 'progress');
      if (!object(value)) return emptyProgress();
      var p = emptyProgress();
      p.completed = countMap(value.completed, true, strict);
      p.deaths = countMap(value.deaths, false, strict);
      if (strict && typeof value.muted !== 'boolean') fail('\u9759\u97f3\u8bbe\u7f6e\u65e0\u6548');
      p.muted = !!value.muted;
      if (strict) integer(value.unlocked, 0, 'unlocked index');
      p.unlocked = Number.isSafeInteger(value.unlocked) ?
        Math.min(levelIds.length - 1, Math.max(0, value.unlocked)) : 0;
      Object.keys(p.completed).forEach(function (id) {
        if (own(index, id)) p.unlocked = Math.max(p.unlocked, Math.min(levelIds.length - 1, index[id] + 1));
      });
      if (runtime || !strict) {
        if (strict) integer(value.current, 0, 'current index');
        var n = Number.isSafeInteger(value.current) ?
          Math.min(levelIds.length - 1, Math.max(0, value.current)) : 0;
        p.current = levelIds[n];
      } else {
        token(value.current, 'current level ID');
        if (!own(index, value.current)) fail('\u5b58\u6863\u7684\u5f53\u524d\u5173\u5361\u4e0d\u5b58\u5728');
        p.current = value.current;
      }
      return p;
    }
    function validateProfile(value) {
      fields(value, ['id', 'nickname', 'createdAt', 'progress', 'records', 'seenRuns', 'resetRevision', 'publicSecret'],
        ['id', 'nickname', 'createdAt', 'progress', 'records'], 'profile');
      var p = {
        id: token(value.id, 'profile ID'),
        nickname: nickname(value.nickname),
        createdAt: integer(value.createdAt, 0, 'creation timestamp'),
        progress: validateProgress(value.progress, true, false),
        records: {},
        seenRuns: {},
        resetRevision: own(value, 'resetRevision') ? integer(value.resetRevision, 0, 'reset revision') : 0
      };
      if (own(value, 'publicSecret')) {
        if (typeof value.publicSecret !== 'string' || !/^[a-f0-9]{64}$/.test(value.publicSecret)) fail('排行榜身份凭据无效');
        p.publicSecret = value.publicSecret;
      }
      if (!object(value.records)) fail('\u6210\u7ee9\u6570\u636e\u683c\u5f0f\u65e0\u6548');
      var knownRuns = Object.create(null);
      Object.keys(value.records).forEach(function (v) {
        token(v, 'record version');
        var levels = value.records[v];
        if (!object(levels)) fail('\u7248\u672c\u6210\u7ee9\u6570\u636e\u65e0\u6548');
        p.records[v] = {};
        knownRuns[v] = Object.create(null);
        Object.keys(levels).forEach(function (id) {
          if (!own(index, id)) fail('\u6210\u7ee9\u5bf9\u5e94\u7684\u5173\u5361\u4e0d\u5b58\u5728');
          fields(levels[id], ['deaths', 'time'], ['deaths', 'time'], 'best records');
          var pair = { deaths: null, time: null };
          ['deaths', 'time'].forEach(function (kind) {
            if (levels[id][kind] !== null) {
              var run = validateRun(levels[id][kind]);
              var existing = knownRuns[v][run.runId];
              if (existing && (existing.levelId !== id ||
                  JSON.stringify(existing.run) !== JSON.stringify(run))) fail('\u540c\u4e00\u6311\u6218ID\u7684\u6210\u7ee9\u51b2\u7a81');
              knownRuns[v][run.runId] = { levelId: id, run: run };
              pair[kind] = run;
            }
          });
          if (pair.deaths && pair.time &&
              (compare(pair.deaths, pair.time, 'deaths') > 0 ||
               compare(pair.time, pair.deaths, 'time') > 0)) fail('\u4e24\u9879\u6700\u4f73\u6210\u7ee9\u4e0d\u4e00\u81f4');
          p.records[v][id] = pair;
        });
      });
      if (own(value, 'seenRuns')) {
        if (!object(value.seenRuns)) fail('\u5df2\u63d0\u4ea4\u6311\u6218\u6570\u636e\u65e0\u6548');
        Object.keys(value.seenRuns).forEach(function (v) {
          token(v, 'submitted version');
          if (!object(value.seenRuns[v])) fail('\u5df2\u63d0\u4ea4\u6311\u6218\u6570\u636e\u65e0\u6548');
          p.seenRuns[v] = {};
          Object.keys(value.seenRuns[v]).forEach(function (id) {
            token(id, 'submitted run ID');
            var level = value.seenRuns[v][id];
            if (!own(index, level)) fail('\u5df2\u63d0\u4ea4\u6311\u6218\u7684\u5173\u5361\u4e0d\u5b58\u5728');
            p.seenRuns[v][id] = level;
          });
        });
      }
      Object.keys(knownRuns).forEach(function (v) {
        if (!own(p.seenRuns, v)) p.seenRuns[v] = {};
        Object.keys(knownRuns[v]).forEach(function (id) {
          var level = knownRuns[v][id].levelId;
          if (own(p.seenRuns[v], id) && p.seenRuns[v][id] !== level) fail('\u540c\u4e00\u6311\u6218ID\u7684\u5173\u5361\u51b2\u7a81');
          p.seenRuns[v][id] = level;
        });
      });
      return p;
    }
    function validateState(value) {
      fields(value, ['version', 'activeId', 'profiles'], ['version', 'activeId', 'profiles'], 'store');
      if (value.version !== 2 || !Array.isArray(value.profiles) || !value.profiles.length) fail('\u5b58\u6863\u7248\u672c\u6216\u73a9\u5bb6\u5217\u8868\u65e0\u6548');
      var ids = Object.create(null);
      var profiles = value.profiles.map(function (p) {
        var valid = validateProfile(p);
        if (own(ids, valid.id)) fail('\u73a9\u5bb6ID\u91cd\u590d');
        ids[valid.id] = true;
        return valid;
      });
      if (!own(ids, value.activeId)) fail('\u5f53\u524d\u73a9\u5bb6\u5b58\u6863\u4e0d\u5b58\u5728');
      return { version: 2, activeId: value.activeId, profiles: profiles };
    }
    function find(id) {
      return state.profiles.find(function (p) { return p.id === id; }) || null;
    }
    function activeProfile() { return find(state.activeId); }
    function meta(p) { return { id: p.id, nickname: p.nickname, createdAt: p.createdAt }; }
    function syncLive() {
      var p = activeProfile().progress;
      if (!live) live = {};
      live.unlocked = p.unlocked;
      live.completed = copy(p.completed);
      live.deaths = copy(p.deaths);
      live.muted = p.muted;
      live.current = index[p.current];
    }
    function captureLive(p) {
      activeProfile().progress = validateProgress(p || live, true, true);
    }
    function mergeProgress(a, b) {
      var p = copy(a);
      Object.keys(b.completed).forEach(function (id) { if (b.completed[id]) p.completed[id] = true; });
      Object.keys(b.deaths).forEach(function (id) { p.deaths[id] = Math.max(p.deaths[id] || 0, b.deaths[id]); });
      p.unlocked = Math.max(a.unlocked, b.unlocked);
      return validateProgress(p, true, false);
    }
    function compatibleRuns(a, b) {
      Object.keys(a.seenRuns).forEach(function (v) {
        if (!own(b.seenRuns, v)) return;
        Object.keys(a.seenRuns[v]).forEach(function (id) {
          if (own(b.seenRuns[v], id) && a.seenRuns[v][id] !== b.seenRuns[v][id]) {
            fail('\u540c\u4e00\u6311\u6218ID\u7684\u5173\u5361\u51b2\u7a81');
          }
        });
      });
      Object.keys(a.records).forEach(function (v) {
        if (!own(b.records, v)) return;
        var runs = Object.create(null);
        Object.keys(a.records[v]).forEach(function (level) {
          ['deaths', 'time'].forEach(function (kind) {
            var run = a.records[v][level][kind];
            if (run) runs[run.runId] = run;
          });
        });
        Object.keys(b.records[v]).forEach(function (level) {
          ['deaths', 'time'].forEach(function (kind) {
            var run = b.records[v][level][kind];
            if (run && own(runs, run.runId) &&
                JSON.stringify(runs[run.runId]) !== JSON.stringify(run)) {
              fail('\u540c\u4e00\u6311\u6218ID\u7684\u6210\u7ee9\u51b2\u7a81');
            }
          });
        });
      });
    }
    function mergeProfile(a, b, importing) {
      var p = copy(a);
      if (importing && a.publicSecret && b.publicSecret && a.publicSecret !== b.publicSecret) {
        fail('此玩家 ID 的排行榜身份凭据冲突，请使用原来的存档备份。');
      }
      // The persisted credential wins when another tab has already created it.
      if (b.publicSecret) p.publicSecret = b.publicSecret;
      p.createdAt = Math.min(a.createdAt, b.createdAt);
      if (!importing && a.resetRevision !== b.resetRevision) {
        var newer = a.resetRevision > b.resetRevision ? a : b;
        p.progress = copy(newer.progress);
        p.records = copy(newer.records);
        p.seenRuns = copy(newer.seenRuns);
      } else {
        compatibleRuns(a, b);
        p.progress = mergeProgress(a.progress, b.progress);
        Object.keys(b.records).forEach(function (v) {
          if (!own(p.records, v)) p.records[v] = {};
          Object.keys(b.records[v]).forEach(function (id) {
            var left = p.records[v][id] || { deaths: null, time: null };
            var right = b.records[v][id];
            p.records[v][id] = {
              deaths: choose(left.deaths, right.deaths, 'deaths'),
              time: choose(left.time, right.time, 'time')
            };
          });
        });
        Object.keys(b.seenRuns).forEach(function (v) {
          if (!own(p.seenRuns, v)) p.seenRuns[v] = {};
          Object.keys(b.seenRuns[v]).forEach(function (id) {
            if (!own(p.seenRuns[v], id)) p.seenRuns[v][id] = b.seenRuns[v][id];
          });
        });
      }
      p.resetRevision = Math.max(a.resetRevision, b.resetRevision);
      return p;
    }
    function mergeState(other) {
      var profiles = state.profiles.map(copy);
      other.profiles.forEach(function (p) {
        var i = profiles.findIndex(function (local) { return local.id === p.id; });
        if (i >= 0) profiles[i] = mergeProfile(profiles[i], p, false);
        else profiles.push(copy(p));
      });
      state.profiles = profiles;
      syncLive();
    }
    function backup(raw) {
      protectedRaw = raw;
      notice('\u68c0\u6d4b\u5230\u672c\u673a\u5b58\u6863\u635f\u574f\uff0c\u5df2\u5c1d\u8bd5\u6062\u590d\u8fdb\u5ea6\uff0c\u4e0d\u4f1a\u8865\u9020\u5386\u53f2\u6210\u7ee9\u3002');
      try {
        storage.setItem(KEY + '-corrupt-' + stamp() + '-' + randomId(crypto, ''), raw);
        protectedRaw = null;
        notice('\u539f\u59cb\u635f\u574f\u5b58\u6863\u5df2\u5728\u672c\u673a\u5907\u4efd\u3002');
        return true;
      } catch (e) {
        notice('\u5907\u4efd\u5931\u8d25\uff0c\u4e0d\u4f1a\u8986\u76d6\u539f\u59cb\u5b58\u6863\u3002');
        return error('\u65e0\u6cd5\u5907\u4efd\u635f\u574f\u5b58\u6863\uff1a' + String(e && e.message || e));
      }
    }
    function readLatest() {
      if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
        return error('\u672c\u673a\u5b58\u50a8\u4e0d\u53ef\u7528\uff0c\u672c\u6b21\u8fdb\u5ea6\u4ec5\u5728\u5185\u5b58\u4e2d\uff0c\u5237\u65b0\u540e\u53ef\u80fd\u4e22\u5931\u3002');
      }
      var raw;
      try { raw = storage.getItem(KEY); }
      catch (e) { return error('\u65e0\u6cd5\u8bfb\u53d6\u672c\u673a\u5b58\u6863\uff0c\u672a\u8986\u76d6\u539f\u6570\u636e\uff1a' + String(e && e.message || e)); }
      if (raw === null || raw === '') return true;
      var latest;
      try { latest = validateState(parse(raw, false)); }
      catch (e) { return backup(raw); }
      protectedRaw = null;
      try { mergeState(latest); }
      catch (e) { return error('\u672c\u673a\u5b58\u6863\u5408\u5e76\u5931\u8d25\uff0c\u672a\u8986\u76d6\u539f\u6570\u636e\uff1a' + String(e && e.message || e)); }
      return true;
    }
    function persist() {
      if (!readLatest()) return false;
      if (protectedRaw !== null) return error('\u539f\u59cb\u635f\u574f\u5b58\u6863\u5df2\u4fdd\u7559\uff0c\u672c\u6b21\u66f4\u6539\u4ec5\u5728\u5185\u5b58\u4e2d\u3002');
      try { storage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { return error('\u672c\u673a\u4fdd\u5b58\u5931\u8d25\uff0c\u5237\u65b0\u540e\u53ef\u80fd\u4e22\u5931\u672c\u6b21\u8fdb\u5ea6\uff1a' + String(e && e.message || e)); }
      try { storage.setItem(LEGACY_KEY, JSON.stringify(live)); }
      catch (e) { return error('\u73a9\u5bb6\u5b58\u6863\u5df2\u4fdd\u5b58\uff0c\u4f46\u65e7\u7248\u517c\u5bb9\u8fdb\u5ea6\u5199\u5165\u5931\u8d25\uff1a' + String(e && e.message || e)); }
      durable.persistent = true;
      durable.error = '';
      return true;
    }
    function newProfile(name, progress) {
      var id;
      for (var attempt = 0; attempt < 32; attempt++) {
        id = randomId(crypto, 'player-');
        if (!find(id)) break;
      }
      if (find(id)) fail('\u65e0\u6cd5\u751f\u6210\u4e0d\u91cd\u590d\u7684\u672c\u673a\u73a9\u5bb6ID');
      return {
        id: id, nickname: nickname(name), createdAt: stamp(),
        progress: progress || emptyProgress(), records: {}, seenRuns: {}, resetRevision: 0
      };
    }
    function initialize() {
      var raw = null;
      var readable = true;
      if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
        error('\u672c\u673a\u5b58\u50a8\u4e0d\u53ef\u7528\uff0c\u672c\u6b21\u8fdb\u5ea6\u4ec5\u5728\u5185\u5b58\u4e2d\uff0c\u5237\u65b0\u540e\u53ef\u80fd\u4e22\u5931\u3002');
        readable = false;
      } else {
        try { raw = storage.getItem(KEY); }
        catch (e) { error('\u65e0\u6cd5\u8bfb\u53d6\u672c\u673a\u5b58\u6863\uff1a' + String(e && e.message || e)); readable = false; }
      }
      if (readable && raw !== null && raw !== '') {
        try {
          state = validateState(parse(raw, false));
          syncLive();
          durable.persistent = true;
          return;
        } catch (e) { backup(raw); }
      }
      var progress = emptyProgress();
      var migrated = false;
      if (readable) {
        try {
          var legacy = storage.getItem(LEGACY_KEY);
          if (legacy !== null && legacy !== '') {
            var data = parse(legacy, false);
            if (!object(data)) fail('\u65e7\u7248\u5b58\u6863\u683c\u5f0f\u65e0\u6548');
            progress = validateProgress(data, false, true);
            migrated = true;
          }
        } catch (e) { notice('\u65e7\u7248\u5b58\u6863\u65e0\u6cd5\u8bfb\u53d6\uff0c\u672a\u5220\u9664\u539f\u6570\u636e\u3002'); }
      }
      var guest = newProfile('\u8bbf\u5ba2', progress);
      state.profiles.push(guest);
      state.activeId = guest.id;
      syncLive();
      if (migrated) notice('\u65e7\u7248\u8fdb\u5ea6\u5df2\u8fc1\u79fb\u5230\u672c\u673a\u8bbf\u5ba2\uff0c\u5386\u53f2\u6700\u4f73\u6210\u7ee9\u4ecd\u4e3a\u7a7a\u3002');
      if (readable && protectedRaw === null) persist();
    }
    function inspect(text) {
      var envelope = parse(text);
      fields(envelope, ['format', 'version', 'profile'], ['format', 'version', 'profile'], 'import envelope');
      if (envelope.format !== FORMAT || envelope.version !== 2) fail('\u4e0d\u652f\u6301\u6b64\u5b58\u6863\u683c\u5f0f\u6216\u7248\u672c');
      var p = validateProfile(envelope.profile);
      var existing = find(p.id);
      if (existing) {
        compatibleRuns(existing, p);
        if (existing.publicSecret && p.publicSecret && existing.publicSecret !== p.publicSecret) {
          fail('此玩家 ID 的排行榜身份凭据冲突，请使用原来的存档备份。');
        }
      }
      return p;
    }
    function bestFor(p, id) {
      return p.records[version] && p.records[version][id] || { deaths: null, time: null };
    }
    function knownLevel(id) {
      if (!own(index, id)) fail('\u5173\u5361ID\u4e0d\u5b58\u5728');
      return id;
    }

    initialize();
    return {
      progress: function () { return live; },
      active: function () { return meta(activeProfile()); },
      publicIdentity: function () {
        captureLive();
        readLatest();
        var p = activeProfile();
        if (!p.publicSecret) {
          if (!crypto || typeof crypto.getRandomValues !== 'function') fail('此浏览器无法创建排行榜身份，进度仍保存在本机。');
          var secretBytes = new Uint8Array(32);
          crypto.getRandomValues(secretBytes);
          p.publicSecret = Array.from(secretBytes, function (n) { return n.toString(16).padStart(2, '0'); }).join('');
          persist();
        }
        return { id: activeProfile().id, nickname: activeProfile().nickname, secret: activeProfile().publicSecret };
      },
      profiles: function () { return state.profiles.map(meta); },
      status: function () { return copy(durable); },
      save: function (progress) {
        captureLive(progress);
        syncLive();
        return persist();
      },
      createProfile: function (name) {
        name = nickname(name);
        captureLive();
        readLatest();
        var p = newProfile(name);
        state.profiles.push(p);
        state.activeId = p.id;
        live = null;
        syncLive();
        persist();
        return meta(p);
      },
      selectProfile: function (id) {
        token(id, 'profile ID');
        captureLive();
        readLatest();
        if (!find(id)) fail('\u73a9\u5bb6ID\u4e0d\u5b58\u5728');
        state.activeId = id;
        live = null;
        syncLive();
        persist();
        return meta(activeProfile());
      },
      renameProfile: function (name) {
        name = nickname(name);
        captureLive();
        activeProfile().nickname = name;
        persist();
        return meta(activeProfile());
      },
      recordRun: function (levelId, run) {
        knownLevel(levelId);
        run = validateRun(run);
        captureLive();
        readLatest();
        var p = activeProfile();
        if (!own(p.seenRuns, version)) p.seenRuns[version] = {};
        if (own(p.seenRuns[version], run.runId)) {
          if (p.seenRuns[version][run.runId] !== levelId) fail('\u6b64\u6311\u6218ID\u5df2\u7528\u4e8e\u5176\u4ed6\u5173\u5361');
          return { improvedDeaths: false, improvedTime: false, stored: persist() };
        }
        var best = bestFor(p, levelId);
        var improvedDeaths = !best.deaths || compare(run, best.deaths, 'deaths') < 0;
        var improvedTime = !best.time || compare(run, best.time, 'time') < 0;
        if (!own(p.records, version)) p.records[version] = {};
        p.records[version][levelId] = {
          deaths: improvedDeaths ? copy(run) : best.deaths,
          time: improvedTime ? copy(run) : best.time
        };
        p.seenRuns[version][run.runId] = levelId;
        return { improvedDeaths: improvedDeaths, improvedTime: improvedTime, stored: persist() };
      },
      best: function (levelId) { return copy(bestFor(activeProfile(), knownLevel(levelId))); },
      leaderboard: function (levelId, kind) {
        knownLevel(levelId);
        if (kind !== 'deaths' && kind !== 'time') fail('\u6392\u884c\u7c7b\u578b\u65e0\u6548');
        var rows = [];
        state.profiles.forEach(function (p) {
          var run = bestFor(p, levelId)[kind];
          if (run) rows.push({
            rank: 0, id: p.id, nickname: p.nickname, deaths: run.deaths,
            timeMs: run.timeMs, runId: run.runId, finishedAt: run.finishedAt,
            isMe: p.id === state.activeId
          });
        });
        rows.sort(function (a, b) { return compare(a, b, kind) || displayCompare(a.id, b.id); });
        rows.forEach(function (row, i) {
          row.rank = i && compare(row, rows[i - 1], kind) === 0 ? rows[i - 1].rank : i + 1;
        });
        return rows;
      },
      exportProfile: function () {
        captureLive();
        var text = JSON.stringify({ format: FORMAT, version: 2, profile: activeProfile() });
        if (bytes(text) > MAX_BYTES) fail('存档超过 2 MB，无法导出为可导入的备份；本机数据仍保留。');
        return text;
      },
      inspectImport: function (text) {
        var p = inspect(text);
        var result = meta(p);
        result.merge = !!find(p.id);
        return result;
      },
      importProfile: function (text) {
        var incoming = inspect(text);
        captureLive();
        readLatest();
        var existing = find(incoming.id);
        if (existing) {
          state.profiles[state.profiles.indexOf(existing)] = mergeProfile(existing, incoming, true);
        } else state.profiles.push(incoming);
        state.activeId = incoming.id;
        live = null;
        syncLive();
        persist();
        var result = meta(activeProfile());
        result.merge = !!existing;
        return result;
      },
      resetProgress: function () {
        captureLive();
        readLatest();
        var p = activeProfile();
        if (p.resetRevision === MAX_INT) fail('\u91cd\u7f6e\u6b21\u6570\u8d85\u51fa\u5b89\u5168\u8303\u56f4');
        p.resetRevision++;
        p.progress = emptyProgress();
        p.records = {};
        p.seenRuns = {};
        syncLive();
        persist();
        return live;
      }
    };
  }

  function createChallenge(options) {
    options = options || {};
    var levelId = token(options.levelId, 'level ID');
    var now = own(options, 'now') ? options.now : function () {
      return root.performance && typeof root.performance.now === 'function' ?
        root.performance.now() : Date.now();
    };
    var idFactory = own(options, 'idFactory') ? options.idFactory : function () { return randomId(defaultCrypto(), 'run-'); };
    if (typeof now !== 'function' || typeof idFactory !== 'function') fail('\u6311\u6218\u8ba1\u65f6\u5668\u6216ID\u751f\u6210\u5668\u65e0\u6548');
    var runId = token(idFactory(), 'run ID');
    var started = false, finished = false, cancelled = false;
    var deaths = 0, startTime = 0, lastTime = 0, frozenTime = 0;
    function sample() {
      var t;
      try { t = now(); } catch (e) { cancelled = true; return null; }
      if (typeof t !== 'number' || !Number.isFinite(t) || Math.abs(t) > MAX_INT) {
        cancelled = true;
        return null;
      }
      if (!started) return t;
      lastTime = Math.max(lastTime, t);
      return lastTime;
    }
    function elapsed() {
      if (!started) return 0;
      if (finished || cancelled) return frozenTime;
      var t = sample();
      if (t === null) return frozenTime;
      var ms = Math.floor(t - startTime);
      if (!Number.isSafeInteger(ms) || ms < 0) { cancelled = true; return frozenTime; }
      frozenTime = ms;
      return ms;
    }
    return {
      start: function () {
        if (started || finished || cancelled) return false;
        var t = sample();
        if (t === null) return false;
        startTime = lastTime = t;
        started = true;
        return true;
      },
      failure: function () {
        if (!started || finished || cancelled || deaths === MAX_INT) return false;
        deaths++;
        return true;
      },
      finish: function () {
        if (!started || finished || cancelled) return null;
        var ms = elapsed();
        if (cancelled) return null;
        var at = Date.now();
        if (!Number.isSafeInteger(at) || at < 0) return null;
        frozenTime = Math.max(1, ms);
        finished = true;
        return { runId: runId, deaths: deaths, timeMs: frozenTime, finishedAt: at };
      },
      cancel: function () {
        if (finished || cancelled) return false;
        elapsed();
        cancelled = true;
        return true;
      },
      snapshot: function () {
        var ms = elapsed();
        return {
          levelId: levelId, runId: runId, started: started, finished: finished,
          cancelled: cancelled, deaths: deaths, timeMs: ms
        };
      }
    };
  }

  return { createStore: createStore, createChallenge: createChallenge };
}));
