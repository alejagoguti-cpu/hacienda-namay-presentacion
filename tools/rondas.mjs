// Agrupa los elementos de Canva por objeto del moodboard y arma rondas de objetos que no se tocan
import fs from 'fs';
const P = {
  1: { // [id, left, top, w, h, objeto]
    el: [['LBHrzPyShGWK6zks', 726, 191, 147, 147, 0], ['LBff4D4PBpFV7BNY', 579, 191, 147, 147, 0], ['LBDL0SghFcVsWzSR', 1021, 338, 147, 147, 0], ['LBz4qYfqGL7QGm45', 874, 338, 147, 147, 0], ['LBmBvGQgZnyWggGL', 726, 338, 147, 147, 0], ['LBxp0N93mNXcmfcq', 579, 338, 147, 147, 0], ['LBcW8rCKq1jrz2g6', 1021, 485, 147, 147, 0], ['LBj0Lm2M20v0D2rs', 874, 485, 147, 147, 0], ['LBjr9qGMJ9y0GZgV', 726, 485, 147, 147, 0], ['LB4nqbFND0dLP9t7', 579, 485, 147, 147, 0],
      ['LBv8tb30f7GWZxLh', 811, 220, 166, 249, 1], ['LBbHfCQvdKkVHP3N', 940, 265, 383, 383, 2], ['LB8CXLR7N3m9RGMX', 992, 249, 477, 352, 3], ['LBW0kYM7vrKH8bTQ', 721, 316, 119, 192, 4], ['LBrC3yqFQTh2fBR3', 928, 334, 138, 209, 5], ['LB8BYDw6QHXMrrMV', 781, 421, 224, 278, 6],
      ['LBymnFTRh5K1ScYp', 566, 449, 104, 116, 7], ['LBZmd1zX9KH817TZ', 592, 558, 74, 124, 7], ['LBjXcjSkP5vGklC2', 558, 298, 143, 272, 7], ['LBKtFfCLVxBLrM1m', 627, 527, 75, 178, 7], ['LBNGQTMCPdtdg8BZ', 523, 459, 117, 124, 7], ['LBXnwylXDWBn4F8K', 558, 571, 41, 98, 7],
      ['LBmN871W3StdcHNv', 701, 575, 139, 195, 8], ['LBrKjXMw55r2ngkQ', 753, 612, 37, 79, 9], ['LBvfJ5gCRNf3tHbl', 950, 603, 109, 208, 10], ['LBXjkxVQWkBMw6fh', 1009, 603, 194, 194, 11], ['LBYYWwDvs9z021TC', 451, 675, 370, 106, 12], ['LBM93VNMJ2dkrMSl', 824, 543, 169, 296, 13], ['LBkL6hx6pGvjjx4H', 1157, 586, 195, 253, 14], ['LBmCXQMTWVfsc86b', 1013, 734, 118, 94, 15],
      ['LB98ShNYjlc5SXxZ', 495, 626, 42, 60, 16], ['LBdj55PFsvJnNQY5', 539, 641, 30, 47, 16], ['LBHQy4FgVt4Xk4MS', 520, 652, 28, 43, 16]],
    otros: ['LBMRsMLHT8Dv8BpJ', 'LBN9sBFF3F1jkkyP', 'LBzMTRhKbHHF4H67', 'LBKNP3QZnRWLYNy2']
  },
  2: {
    el: [['LBGGTfpWj5VKZsr9', 861, 242, 408, 408, 0], ['LB3rNRwzt8zyNG87', 674, 377, 78, 313, 1], ['LBKBqTZs1ClkYHw1', 750, 377, 75, 313, 1], ['LBk3zFj3qs6FfJwV', 824, 377, 78, 313, 1], ['LBT75r3VBGgqDggc', 900, 377, 75, 313, 1],
      ['LBggFnZh2DZTyYBY', 658, 174, 501, 200, 2], ['LBzhc0x3zkmPQs2Q', 553, 398, 295, 445, 3], ['LBD4B4R1d8J18hSj', 821, 429, 231, 137, 4], ['LBb3nr0HX0stdMFM', 1055, 429, 87, 191, 5], ['LBr4q1RSF8SmZZPZ', 973, 533, 449, 279, 6]],
    otros: ['LBqbjSH3qYCGWLcW', 'LBJdNXPJVD2TQBPf', 'LB7NgSV8lpTgyH4l', 'LBT6RJ2fmr04QbSj']
  },
  3: {
    el: [['LB4Z4D4MpLYkNSD3', 875, 199, 329, 551, 0], ['LBZnrSwHL03qW3Sk', 596, 278, 201, 206, 1], ['LBRK9cjM2swkqnpC', 649, 352, 361, 360, 2], ['LBT6f9PYHHJ64Tc3', 854, 159, 187, 301, 3], ['LBPFLg9nqVzQtBRp', 1134, 309, 175, 210, 4], ['LBwrJCgCm7tdRZ3k', 701, 532, 192, 288, 5], ['LBlgcZQdZ1jt3GtH', 452, 309, 289, 567, 6], ['LBx6nJsyKVS1FBzj', 948, 460, 376, 415, 7]],
    otros: ['LBLzVKXSBqNhxTqG', 'LBHxRnpN3q8nK8kq', 'LBZJm8WMYnRYQSX0', 'LB8CzcBCJwWTDR1l', 'LBLnnfL393mp0Sh0', 'LBJdYQV7TdfDNPMs', 'LBX8lCCGfw4F90BL', 'LBVVJpSTQRCXFwNN', 'LBCP69mJWjGTHPTr', 'LBrjR1DNTqD4MW11', 'LBKrdJxhTxKPwmPS']
  }
};
const out = {};
for (const [pg, D] of Object.entries(P)) {
  const obj = {};
  for (const [id, l, t, w, h, k] of D.el) { const o = obj[k] || (obj[k] = { ids: [], b: [1e9, 1e9, -1e9, -1e9] }); o.ids.push(id); o.b = [Math.min(o.b[0], l), Math.min(o.b[1], t), Math.max(o.b[2], l + w), Math.max(o.b[3], t + h)]; }
  const ks = Object.keys(obj).map(Number).sort((a, b) => (obj[b].b[2] - obj[b].b[0]) * (obj[b].b[3] - obj[b].b[1]) - (obj[a].b[2] - obj[a].b[0]) * (obj[a].b[3] - obj[a].b[1]));
  const M = 6, toca = (a, b) => !(a[2] + M < b[0] || b[2] + M < a[0] || a[3] + M < b[1] || b[3] + M < a[1]);
  const rondas = [];
  for (const k of ks) { let r = rondas.find((R) => R.every((j) => !toca(obj[j].b, obj[k].b))); if (!r) rondas.push(r = []); r.push(k); }
  out[pg] = { obj, rondas, otros: D.otros, todos: D.el.map((e) => e[0]) };
  console.log('pág', pg, 'rondas', rondas.length, JSON.stringify(rondas));
}
fs.writeFileSync('raw/rondas.json', JSON.stringify(out, null, 1));
