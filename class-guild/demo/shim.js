/* 구글 서비스 흉내: 체험판과 자동 점검에서 Code.gs를 그대로 돌리기 위한 메모리 구현입니다. */
function makeGas(saved) {
  const mem = saved || { sheets: {}, props: {} }, cache = {};
  mem.books = mem.books || {};
  const sheetIn = (sheets, name) => {
    const d = () => sheets[name];
    return {
      getLastRow() { let n = d().length; while (n && d()[n - 1].every(v => v === '' || v === undefined)) n--; return n; },
      getMaxRows: () => 1000 + d().length, getLastColumn: () => Math.max(1, ...d().map(r => r.length)),
      appendRow(r) { const n = this.getLastRow(); d()[n] = r.slice(); }, insertRowsAfter() {}, setFrozenRows() {}, deleteRow(i) { d().splice(i - 1, 1); },
      getRange(r, c, h = 1, w = 1) {
        const R = {
          getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => (d()[r - 1 + i] || [])[c - 1 + j] ?? '')),
          setValues(v) {
            if (v.length !== h || v.some(x => x.length !== w)) throw Error('범위 크기 불일치');
            v.forEach((row, i) => { while (d().length < r + i) d().push([]); row.forEach((x, j) => { d()[r - 1 + i][c - 1 + j] = x; }); }); return R;
          },
          clearContent() { for (let i = 0; i < h; i++) if (d()[r - 1 + i]) d()[r - 1 + i] = []; return R; },
          setNumberFormat: () => R, setFormula: () => R, setFontWeight: () => R, setBackground: () => R
        };
        return R;
      }
    };
  };
  const bookOf = (id, sheets) => ({
    getId: () => id, getSheetByName: n => sheets[n] ? sheetIn(sheets, n) : null, getSheets: () => Object.keys(sheets).map(n => sheetIn(sheets, n)),
    insertSheet(n) { sheets[n] = []; return sheetIn(sheets, n); }
  }), book = bookOf('demo', mem.sheets);
  const hex = () => Math.floor(Math.random() * 16).toString(16);
  const store = o => ({ getProperty: k => o[k] ?? null, setProperty(k, v) { o[k] = String(v); } });
  return {
    mem, cache,
    SpreadsheetApp: { getActiveSpreadsheet: () => book, openById(id) { if (id === 'demo') return book; if (!mem.books[id]) throw Error('파일 없음'); return bookOf(id, mem.books[id]); }, create(n) { const id = 'b' + Object.keys(mem.books).length; mem.books[id] = { 시트1: [] }; return bookOf(id, mem.books[id]); }, flush() {}, getUi() { throw Error('웹에서는 쓸 수 없습니다'); } },
    PropertiesService: { getScriptProperties: () => store(mem.props) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, getAll: ks => Object.fromEntries(ks.filter(k => k in cache).map(k => [k, cache[k]])), putAll(o) { for (const k in o) { if (String(o[k]).length > 1e5) throw Error('캐시 값이 너무 큼'); cache[k] = String(o[k]); } }, put(k, v) { cache[k] = String(v); }, remove(k) { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    HtmlService: {},
    Utilities: {
      DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 },
      getUuid: () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, hex),
      computeDigest: (a, s) => s, base64Encode: s => 'demo:' + s,
      formatDate(date, tz) {
        const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
          .formatToParts(date).forEach(x => { p[x.type] = x.value; });
        return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
      }
    }
  };
}
if (typeof module !== 'undefined') module.exports = makeGas;
