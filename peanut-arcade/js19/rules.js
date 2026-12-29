"use strict";
/* Firebase에 붙여 넣는 규칙. 선생님 비밀번호는 이 규칙 안에만 있고 저장소나 사이트에는 없다 */
const rankRules = pw => {
  const up = n => "newData" + ".parent()".repeat(n), T = n => `${up(n)}.child('a/'+$c+'/t').val() === now`, S = n => `${up(n)}.child('s/'+$c+'/'+$n+'/t').val() === now`;
  const NUM = "$n.matches(/^([1-9]|[1-3][0-9]|40)$/)", SLOT = "$g.matches(/^[a-z0-9]{2,12}(:[a-z]{0,2}[0-9]{1,2})?$/)", V = "newData.isNumber() && newData.val() >= 0 && newData.val() <= 10000000", no = {".validate": false};
  return JSON.stringify({rules: {
    ".read": false, ".write": false,
    a: {$c: {".write": `newData.child('k').val() === '${pw}' && newData.child('t').val() === now`, ".validate": "$c.matches(/^[A-HJ-NP-Z2-9]{6}$/) && newData.hasChildren(['k', 't'])"}},
    s: {$c: {".write": T(2), $n: {
      ".write": "newData.child('t').val() === now && root.child('c/'+$c+'/i').exists() && (!data.exists() || data.child('k').val() === newData.child('k').val())",
      ".validate": `${NUM} && newData.hasChildren(['k', 't'])`, k: {".validate": "newData.isString() && newData.val().matches(/^[0-9]{4}$/)"}, t: {".validate": "newData.val() === now"}, $x: no}}},
    c: {$c: {
      ".read": true, ".write": T(2), ".validate": "$c.matches(/^[A-HJ-NP-Z2-9]{6}$/)",
      i: {".validate": "newData.hasChildren(['n', 'nick'])", n: {".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 20"}, nick: {".validate": "newData.isBoolean()"}, pick: {".validate": "newData.isString() && newData.val().length <= 24"}, $x: no},
      m: {$n: {".write": S(4), ".validate": `${NUM} && newData.hasChildren(['n'])`, n: {".validate": "newData.isString() && newData.val().length <= 8 && (newData.val() === '' || newData.parent().parent().parent().child('i/nick').val() === true)"}, $x: no}},
      b: {$g: {".validate": SLOT, $n: {".write": S(5), ".validate": `${NUM} && newData.hasChildren(['v', 't'])`, v: {".validate": V}, t: {".validate": "newData.isNumber() && newData.val() <= now"}, $x: no}}},
      w: {$w: {".validate": "$w.matches(/^20[0-9][0-9]-[01][0-9]-[0-3][0-9]$/)", $g: {".validate": SLOT, $n: {".write": S(6), ".validate": `${NUM} && newData.hasChildren(['v', 'f', 't'])`, v: {".validate": V}, f: {".validate": V}, t: {".validate": "newData.isNumber() && newData.val() <= now"}, $x: no}}}},
      $x: no}}
  }}, null, 2);
};
/* 규칙에 그대로 들어가므로 따옴표 같은 글자는 받지 않는다 */
const pwOk = s => /^[A-Za-z0-9가-힣]{8,30}$/.test(s);
