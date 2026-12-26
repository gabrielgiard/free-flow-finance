/* Checks for class mode (docs/class.js): student codes and QR codes.
   Run: node class_test.js */
const C = require('./docs/class.js');
let ok = 0, bad = 0;
const check = (n, v, x = '') => { v ? ok++ : bad++; console.log(`  ${v ? 'ok  ' : 'FAIL'}  ${n}${v ? '' : '  -> ' + x}`); };
const quiz = 'AAPL,KO,BRK.B,NSIS-B,2222';
let all = true;
for (const name of ['Maya', 'José Luis', "O'Brien", 'Zoë 2', '李雷', 'أحمد', 'x'.repeat(60)]) for (let m = 0; m < 32; m++) {
  const marks = [...m.toString(2).padStart(5, '0')].map(Number), code = C.encode(quiz, name, marks), r = C.decode(quiz, code);
  if (!r || r.marks.join() !== marks.join() || r.name !== C.tidyName(name).replace(/_/g, ' ') || /\s/.test(code)) all = false;
}
check('every set of answers survives the trip, for any name', all);
const c = C.encode(quiz, 'Maya', [1, 0, 1, 1, 0]);
check('a code from another quiz is refused', C.decode('AAPL,KO', c) === null);
check('changing the name is noticed', C.decode(quiz, c.replace('Maya', 'Mia')) === null);
let caught = 0, tries = 0;
for (let i = c.indexOf('-') + 1; i < c.length; i++) for (const ch of '0123456789abcdefghijklmnopqrstuvwxyz') if (ch !== c[i]) { tries++; if (C.decode(quiz, c.slice(0, i) + ch + c.slice(i + 1)) === null) caught++; }
check('almost every one-letter typing mistake is caught', caught / tries > 0.98, `${caught}/${tries}`);
check('capital letters do not matter', C.decode(quiz, 'Maya-' + c.split('-')[1].toUpperCase()) !== null);
check('nonsense is refused', ['', 'Maya', '-', 'a-b', '<script>-123'].every(x => C.decode(quiz, x) === null));
check('names cannot carry markup', !/[<>&"]/.test(C.encode(quiz, '<b onclick="x">Maya</b>', [1])));
/* QR: the parts a scanner needs. The pictures themselves were read back with OpenCV when this was written. */
for (const len of [2, 50, 100, 150, 200, 265]) {
  const Q = C.qr('h'.repeat(len)), N = Q.length;
  const eye = (r, k) => [...'1111111'].every((_, i) => Q[r][k + i] === 1 && Q[r + 6][k + i] === 1 && Q[r + i][k] === 1 && Q[r + i][k + 6] === 1) && Q[r + 3][k + 3] === 1 && Q[r + 1][k + 1] === 0;
  check(`QR ${len} letters: square, three corners, full`, Q.every(r => r.length === N && r.every(x => x === 0 || x === 1)) && eye(0, 0) && eye(0, N - 7) && eye(N - 7, 0) && (N - 17) % 4 === 0);
  const f = i => (i < 6 ? Q[i][8] : i < 8 ? Q[i + 1][8] : Q[N - 15 + i][8]), g = i => (i < 8 ? Q[8][N - 1 - i] : i < 9 ? Q[8][7] : Q[8][14 - i]);
  check(`QR ${len} letters: both copies of the format agree`, Array.from({ length: 15 }, (_, i) => f(i) === g(i)).every(Boolean));
}
check('a link too long for a code gives none, not a broken one', C.qr('x'.repeat(400)) === null);
console.log(`\n${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
