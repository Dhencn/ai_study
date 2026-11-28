(function (root) {
  function delimiter(text) {
    let quoted = false;
    const counts = new Map([[',', 0], ['\t', 0], [';', 0]]);
    for (const c of text) {
      if (c === '"') quoted = !quoted;
      if (!quoted && /[\r\n]/.test(c)) break;
      if (!quoted && counts.has(c)) counts.set(c, counts.get(c) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1])[0][0];
  }
  function parse(input) {
    const text = input.replace(/^\uFEFF/, '');
    if (text.length > 20 * 1024 * 1024) throw Error('입력이 너무 큽니다.');
    const separator = delimiter(text);
    const records = [];
    let row = [], value = '', state = 'start';
    function field() { row.push(value); value = ''; state = 'start'; }
    function record() { if (row.length || value || state !== 'start') { field(); records.push(row); } row = []; }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (state === 'quoted') {
        if (c === '"' && text[i + 1] === '"') { value += '"'; i++; }
        else if (c === '"') state = 'closed';
        else value += c;
        continue;
      }
      if (c === separator) field();
      else if (c === '\r' || c === '\n') { record(); if (c === '\r' && text[i + 1] === '\n') i++; }
      else if (state === 'closed' || (c === '"' && state !== 'start')) {
        throw Error('CSV '+(records.length + 1)+'번째 레코드의 따옴표 형식을 확인하세요.');
      } else if (c === '"') state = 'quoted';
      else { value += c; state = 'plain'; }
    }
    if (state === 'quoted') throw Error('닫히지 않은 따옴표가 있습니다.');
    record();
    if (!records.length) throw Error('열 이름이 포함된 CSV 두 개를 입력하세요.');
    const headers = records.shift().map(v => v.trim());
    if (headers.includes('') || new Set(headers).size !== headers.length) throw Error('열 이름이 비어 있거나 중복됩니다.');
    const invalid = records.findIndex(row => row.length !== headers.length);
    if (invalid >= 0) throw Error('CSV '+(invalid + 2)+'번째 레코드의 열 개수가 헤더와 다릅니다.');
    return {headers, rows: records};
  }
  function compare(a, b, ka, kb, pairs, trim) {
    const normalize = value => trim ? value.trim() : value;
    function group(rows, index) {
      const groups = new Map();
      for (const row of rows) {
        const key = normalize(row[index]);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      return groups;
    }
    const baseline = group(a.rows, ka), comparison = group(b.rows, kb);
    return [...new Set([...baseline.keys(), ...comparison.keys()])].map(key => {
      const left = baseline.get(key) || [], right = comparison.get(key) || [], changes = [];
      let status;
      if (!key) status = '빈 키';
      else if (left.length > 1 || right.length > 1) status = '중복 키';
      else if (!right.length) status = '누락';
      else if (!left.length) status = '추가';
      else {
        for (const [i, j] of pairs) {
          const before = left[0][i], after = right[0][j];
          if (normalize(before) !== normalize(after)) changes.push({field: a.headers[i], before, after});
        }
        status = changes.length ? '불일치' : '일치';
      }
      return {key, status, left: left.length, right: right.length, changes};
    });
  }
  function csv(rows) {
    return '\uFEFF' + rows.map(row => row.map(value => {
      let cell = String(value);
      if (/^\s*[=+\-@＝＋－＠]|^[\t\n\r]/u.test(cell)) cell = "'" + cell;
      return '"' + cell.replaceAll('"', '""') + '"';
    }).join(',')).join('\r\n');
  }
  root.DataCheck = {parse, compare, csv};
})(globalThis);
