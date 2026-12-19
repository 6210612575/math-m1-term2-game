import type { Question } from '../types/game';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildChoiceQuestion(
  id: string,
  prompt: string,
  correct: string,
  distractors: string[],
  explanation: string
): Question {
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    if (d !== correct && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
  }
  let salt = 1;
  while (uniqueDistractors.length < 3) {
    const fallback = `${correct} (${salt++})`;
    if (!uniqueDistractors.includes(fallback)) uniqueDistractors.push(fallback);
  }
  const options = shuffle([correct, ...uniqueDistractors.slice(0, 3)]);
  return {
    id,
    mechanic: 'choice',
    prompt,
    options,
    correctIndex: options.indexOf(correct),
    explanation,
  };
}

function buildNumericChoices(
  correct: number,
  unit = '',
  allowNegative = false
): { correctStr: string; distractors: string[] } {
  const suffix = unit ? ` ${unit}` : '';
  const fmt = (n: number) => `${n.toLocaleString('en-US')}${suffix}`;
  const candidates = shuffle([
    -correct,
    correct + 1,
    correct - 1,
    correct + 2,
    correct - 2,
    correct + 5,
    correct - 5,
    correct + 10,
    correct - 10,
    correct * 2,
    Math.round(correct / 2),
  ]).filter((v) => v !== correct && (allowNegative || correct < 0 ? true : v >= 0));
  const unique: number[] = [];
  for (const c of candidates) {
    if (!unique.includes(c)) unique.push(c);
    if (unique.length === 3) break;
  }
  let offset = 3;
  while (unique.length < 3) {
    const c = correct + offset++;
    if (c !== correct && !unique.includes(c)) unique.push(c);
  }
  return {
    correctStr: fmt(correct),
    distractors: unique.map(fmt),
  };
}

function randNonZero(min: number, max: number): number {
  let n = randInt(min, max);
  while (n === 0) n = randInt(min, max);
  return n;
}

function formatSignOp(op: '+' | '-', val: number): { expr: string; effectiveDelta: number; ruleHint: string } {
  if (op === '+') {
    if (val < 0) {
      return {
        expr: `+ (${val})`,
        effectiveDelta: val,
        ruleHint: `บวกชนลบเป็นลบ (${val})`,
      };
    }
    return { expr: `+ ${val}`, effectiveDelta: val, ruleHint: `+ ${val}` };
  }
  if (val < 0) {
    return {
      expr: `- (${val})`,
      effectiveDelta: -val,
      ruleHint: `ลบชนลบเป็นบวก (+${-val})`,
    };
  }
  return { expr: `- ${val}`, effectiveDelta: -val, ruleHint: `- ${val}` };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

// ---------- Chapter 1: สมการเชิงเส้นตัวแปรเดียว ----------

function genEq1(id: string): Question {
  const base = randInt(3, 18);
  const x = randInt(2, 16);
  const total = base + x;
  const wrongs = shuffle([x - 2, x + 2, x + 4, Math.max(1, x - 3), x + 5]).filter(
    (v) => v > 0 && v !== x
  );
  const rawOptions = shuffle([x, wrongs[0], wrongs[1], wrongs[2]]);
  return {
    id,
    mechanic: 'balance-scale',
    prompt: `จงเลือกค่า x ที่ทำให้ตาชั่งสมการ x + ${base} = ${total} สมดุล`,
    balanceData: {
      leftLabel: `${total}`,
      leftValue: total,
      rightBaseLabel: `${base}`,
      rightBaseValue: base,
      options: rawOptions.map((v) => ({ label: `x = ${v}`, value: v })),
    },
    explanation: `นำ ${base} ลบออกจากทั้งสองข้าง จะได้ x = ${total} - ${base} = ${x}`,
  };
}

function genEq2(id: string, index: number): Question {
  const mode = index % 3;
  if (mode === 0) {
    const a = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const x = randNonZero(-9, 9);
    const b = randNonZero(-35, 35);
    const op = pick(['+', '-'] as const);
    const { expr, effectiveDelta, ruleHint } = formatSignOp(op, b);
    const rhs = a * x + effectiveDelta;
    if (Math.abs(rhs) <= 99) {
      const { correctStr, distractors } = buildNumericChoices(x, '', true);
      return buildChoiceQuestion(
        id,
        `แก้สมการ: ${a}x ${expr} = ${rhs} ค่า x เท่ากับข้อใด?`,
        `x = ${correctStr}`,
        distractors.map((d) => `x = ${d}`),
        `ใช้กฎเครื่องหมาย ${ruleHint} → ${a}x = ${rhs - effectiveDelta} จากนั้นหารด้วย ${a} จะได้ x = ${x}`
      );
    }
  }
  if (mode === 1) {
    const a = randInt(2, 6);
    const x = randNonZero(-12, 12);
    const b = randInt(10, 45);
    const useNeg = index % 2 === 1;
    const { expr, effectiveDelta, ruleHint } = formatSignOp(useNeg ? '-' : '+', -b);
    const rhs = a * x + effectiveDelta;
    const { correctStr, distractors } = buildNumericChoices(x, '', true);
    return buildChoiceQuestion(
      id,
      `แก้สมการ: ${a}x ${expr} = ${rhs} ค่า x เท่ากับข้อใด?`,
      `x = ${correctStr}`,
      distractors.map((d) => `x = ${d}`),
      `จาก ${ruleHint} จะได้ ${a}x = ${rhs - effectiveDelta} หารด้วย ${a} ได้ x = ${x}`
    );
  }
  const d = randInt(2, 6);
  const q = randNonZero(-8, 8);
  const x = d * q;
  const k = randNonZero(-20, 20);
  const op = pick(['+', '-'] as const);
  const { expr, effectiveDelta, ruleHint } = formatSignOp(op, k);
  const rhs = q + effectiveDelta;
  return buildChoiceQuestion(
    id,
    `แก้สมการ: x/${d} ${expr} = ${rhs}`,
    `x = ${x}`,
    [`x = ${-x}`, `x = ${x + d}`, `x = ${q}`],
    `จาก ${ruleHint} จะได้ x/${d} = ${q} แล้วคูณด้วย ${d} จะได้ x = ${x}`
  );
}

function genEq3(id: string, index: number): Question {
  const mode = index % 3;
  if (mode === 0) {
    const k = randInt(2, 4);
    const x = randInt(4, 15);
    const b = randInt(3, 12);
    const total = k * x + b;
    const { correctStr, distractors } = buildNumericChoices(x);
    return buildChoiceQuestion(
      id,
      `${k} เท่าของจำนวนหนึ่งบวกกับ ${b} เท่ากับ ${total} จำนวนนั้นคือข้อใด?`,
      correctStr,
      distractors,
      `ตั้งสมการ ${k}x + ${b} = ${total} → ${k}x = ${total - b} → x = ${x}`
    );
  }
  if (mode === 1) {
    const ageYoung = randInt(8, 16);
    const diff = randInt(3, 9);
    const total = ageYoung + (ageYoung + diff);
    const { correctStr, distractors } = buildNumericChoices(ageYoung, 'ปี');
    return buildChoiceQuestion(
      id,
      `พี่อายุมากกว่าน้อง ${diff} ปี ถ้ารวมอายุทั้งสองคนได้ ${total} ปี น้องอายุกี่ปี?`,
      correctStr,
      distractors,
      `ให้น้องอายุ x ปี พี่อายุ x + ${diff} ปี จะได้ 2x + ${diff} = ${total} → x = ${ageYoung} ปี`
    );
  }
  const width = randInt(4, 12);
  const extra = randInt(2, 7);
  const perimeter = 2 * (width + (width + extra));
  return buildChoiceQuestion(
    id,
    `สี่เหลี่ยมผืนผ้ามีด้านยาวยาวกว่าด้านกว้าง ${extra} ซม. เส้นรอบรูปยาว ${perimeter} ซม. ด้านกว้างยาวกี่ ซม.?`,
    `${width} ซม.`,
    [`${width + extra} ซม.`, `${width + 2} ซม.`, `${Math.max(1, width - 2)} ซม.`],
    `2(x + x + ${extra}) = ${perimeter} → 2x + ${extra} = ${perimeter / 2} → x = ${width} ซม.`
  );
}

function genEq4(id: string, index: number): Question {
  const mode = index % 3;
  if (mode === 0) {
    return genEq1(id);
  }
  if (mode === 1) {
    const a = randInt(2, 5);
    const x = randInt(2, 12);
    const b = randInt(1, 7);
    const rhs = a * (x + b);
    const { correctStr, distractors } = buildNumericChoices(x);
    return buildChoiceQuestion(
      id,
      `บอสท้าดวล! แก้สมการ: ${a}(x + ${b}) = ${rhs}`,
      `x = ${correctStr}`,
      distractors.map((d) => `x = ${d}`),
      `นำ ${a} หารทั้งสองข้างได้ x + ${b} = ${x + b} → x = ${x}`
    );
  }
  const n = randInt(5, 18);
  const sum = 3 * n + 3;
  return buildChoiceQuestion(
    id,
    `ผลบวกของจำนวนเต็มเรียงติดกัน 3 จำนวนเท่ากับ ${sum} จำนวนที่มากที่สุดคือข้อใด?`,
    `${n + 2}`,
    [`${n}`, `${n + 1}`, `${n + 3}`],
    `x + (x+1) + (x+2) = ${sum} → 3x + 3 = ${sum} → x = ${n} ดังนั้นจำนวนมากที่สุดคือ ${n + 2}`
  );
}

function genEq5(id: string, index: number): Question {
  const a = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
  const x = randNonZero(-9, 9);
  const ax = a * x;

  if (index < 9) {
    const { correctStr, distractors } = buildNumericChoices(ax, '', true);
    return buildChoiceQuestion(
      id,
      `${a}x เมื่อ x = ${x}`,
      correctStr,
      distractors,
      `แทนค่า x = ${x} จะได้ ${a}(${x}) = ${ax}`
    );
  }

  let c = randNonZero(-45, 45);
  const op = pick(['+', '-'] as const);
  let { expr, effectiveDelta, ruleHint } = formatSignOp(op, c);
  let ans = ax + effectiveDelta;
  if (Math.abs(ans) > 99) {
    c = randNonZero(-20, 20);
    ({ expr, effectiveDelta, ruleHint } = formatSignOp(op, c));
    ans = ax + effectiveDelta;
  }
  const { correctStr, distractors } = buildNumericChoices(ans, '', true);
  return buildChoiceQuestion(
    id,
    `${a}x ${expr} เมื่อ x = ${x}`,
    correctStr,
    distractors,
    `แทนค่า x = ${x} ได้ ${a}(${x}) = ${ax} และ ${ruleHint} → ${ax} ${effectiveDelta >= 0 ? `+ ${effectiveDelta}` : `- ${Math.abs(effectiveDelta)}`} = ${ans}`
  );
}

// ---------- Chapter 2: อัตราส่วน สัดส่วน และร้อยละ ----------

function genRat1(id: string, index: number): Question {
  const mode = index % 3;
  if (mode === 0) {
    const a = randInt(1, 5);
    const b = randInt(2, 7);
    const mult = randInt(2, 6);
    const usedB = b * mult;
    const ans = a * mult;
    const { correctStr, distractors } = buildNumericChoices(ans, 'ส่วน');
    return buildChoiceQuestion(
      id,
      `สูตรน้ำหวานใช้น้ำเชื่อม : น้ำเปล่า = ${a} : ${b} ถ้าใช้น้ำเปล่า ${usedB} ส่วน ต้องใช้น้ำเชื่อมกี่ส่วน?`,
      correctStr,
      distractors,
      `คูณด้วย ${mult} ทั้งอัตราส่วน จะได้ ${a * mult} : ${usedB} ดังนั้นใช้น้ำเชื่อม ${ans} ส่วน`
    );
  }
  if (mode === 1) {
    const x = randInt(2, 5);
    const y = randInt(2, 6);
    const z = randInt(3, 8);
    const g1 = gcd(x, y);
    const a = x / g1;
    const b1 = y / g1;
    const b2 = y;
    const c = z;
    const commonB = (b1 * b2) / gcd(b1, b2);
    const finalA = a * (commonB / b1);
    const finalC = c * (commonB / b2);
    return buildChoiceQuestion(
      id,
      `กำหนด A : B = ${a} : ${b1} และ B : C = ${b2} : ${c} ดังนั้น A : B : C เท่ากับข้อใด?`,
      `${finalA} : ${commonB} : ${finalC}`,
      [
        `${a} : ${commonB} : ${c}`,
        `${finalA} : ${b1 + b2} : ${finalC}`,
        `${finalA + 1} : ${commonB} : ${finalC + 2}`,
      ],
      `ทำ B ให้เท่ากันคือ ${commonB} จะได้ A : B : C = ${finalA} : ${commonB} : ${finalC}`
    );
  }
  const f = randInt(2, 9);
  const a = randInt(2, 7);
  let b = randInt(3, 9);
  while (b === a) b++;
  const g = gcd(a, b);
  const sa = a / g;
  const sb = b / g;
  return buildChoiceQuestion(
    id,
    `อัตราส่วนอย่างต่ำของ ${sa * f} : ${sb * f} คือข้อใด?`,
    `${sa} : ${sb}`,
    [`${sa * 2} : ${sb}`, `${sa} : ${sb * 2}`, `${sb} : ${sa}`],
    `หารทั้งสองจำนวนด้วย ${f} จะได้ ${sa} : ${sb}`
  );
}

function genRat2(id: string, index: number): Question {
  const mode = index % 2;
  const a = randInt(2, 8);
  const b = randInt(3, 9);
  const m = randInt(2, 6);
  const c = a * m;
  const x = b * m;
  if (mode === 0) {
    const { correctStr, distractors } = buildNumericChoices(x);
    return buildChoiceQuestion(
      id,
      `แก้สัดส่วน: ${a}/${b} = ${c}/x ค่า x เท่ากับข้อใด?`,
      `x = ${correctStr}`,
      distractors.map((d) => `x = ${d}`),
      `จาก ${a} คูณ ${m} ได้ ${c} ดังนั้น x = ${b} × ${m} = ${x}`
    );
  }
  const pricePerItem = randInt(12, 35);
  const q1 = randInt(3, 6);
  const q2 = q1 + randInt(2, 5);
  const total = q2 * pricePerItem;
  const { correctStr, distractors } = buildNumericChoices(total, 'บาท');
  return buildChoiceQuestion(
    id,
    `สมุด ${q1} เล่ม ราคา ${q1 * pricePerItem} บาท ถ้าซื้อสมุด ${q2} เล่ม ต้องจ่ายกี่บาท?`,
    correctStr,
    distractors,
    `สมุด 1 เล่มราคา ${pricePerItem} บาท ดังนั้น ${q2} เล่มราคา ${q2} × ${pricePerItem} = ${total} บาท`
  );
}

function genRat3(id: string, index: number): Question {
  const mode = index % 3;
  if (mode === 0) {
    const price = pick([200, 400, 500, 800, 1000, 1200]);
    const disc = pick([10, 15, 20, 25, 30, 40]);
    const sale = price - (price * disc) / 100;
    const { correctStr, distractors } = buildNumericChoices(sale, 'บาท');
    return buildChoiceQuestion(
      id,
      `เสื้อราคา ${price} บาท ติดป้ายลดราคา ${disc}% ต้องจ่ายเงินกี่บาท?`,
      correctStr,
      distractors,
      `ลดราคา ${(price * disc) / 100} บาท เหลือราคาขาย ${price} - ${(price * disc) / 100} = ${sale} บาท`
    );
  }
  if (mode === 1) {
    const cost = pick([100, 200, 300, 400, 500, 800]);
    const pct = pick([10, 20, 25, 30]);
    const sell = cost + (cost * pct) / 100;
    const { correctStr, distractors } = buildNumericChoices(sell, 'บาท');
    return buildChoiceQuestion(
      id,
      `ซื้อของมาราคาทุน ${cost} บาท ขายได้กำไร ${pct}% ขายไปในราคากี่บาท?`,
      correctStr,
      distractors,
      `กำไร ${(cost * pct) / 100} บาท ดังนั้นราคาขาย = ${cost} + ${(cost * pct) / 100} = ${sell} บาท`
    );
  }
  const total = pick([40, 50, 80, 100, 200]);
  const pct = pick([15, 20, 25, 35, 45, 60]);
  const part = (total * pct) / 100;
  return buildChoiceQuestion(
    id,
    `${part} คิดเป็นกี่เปอร์เซ็นต์ของ ${total}?`,
    `${pct}%`,
    [`${pct + 5}%`, `${Math.max(5, pct - 5)}%`, `${pct + 10}%`],
    `(${part}/${total}) × 100 = ${pct}%`
  );
}

function genRat4(id: string, index: number): Question {
  const mode = index % 2;
  if (mode === 0) {
    const base = pick([1000, 2000, 4000, 5000]);
    const d1 = pick([10, 20]);
    const d2 = pick([10, 25]);
    const after1 = base * (1 - d1 / 100);
    const after2 = after1 * (1 - d2 / 100);
    const { correctStr, distractors } = buildNumericChoices(after2, 'บาท');
    return buildChoiceQuestion(
      id,
      `สินค้าป้ายราคา ${base.toLocaleString('en-US')} บาท ลด ${d1}% แล้วลดเพิ่มอีก ${d2}% จากราคาที่ลดแล้ว เหลือกี่บาท?`,
      correctStr,
      distractors,
      `ลดครั้งแรกเหลือ ${after1} บาท ลดครั้งที่สองอีก ${d2}% เหลือ ${after2} บาท`
    );
  }
  const cost = pick([400, 500, 600, 800, 1000]);
  const pct = pick([20, 25, 30]);
  const sell = cost * (1 + pct / 100);
  const { correctStr, distractors } = buildNumericChoices(cost, 'บาท');
  return buildChoiceQuestion(
    id,
    `ขายสินค้าไป ${sell} บาท ได้กำไร ${pct}% ราคาทุนของสินค้านี้คือกี่บาท?`,
    correctStr,
    distractors,
    `ขายได้ ${100 + pct}% ของทุน = ${sell} บาท → ทุน = (${sell} × 100)/${100 + pct} = ${cost} บาท`
  );
}

// ---------- Chapter 3: กราฟและความสัมพันธ์เชิงเส้น ----------

function genGr1(id: string): Question {
  const x = randInt(-4, 4);
  const y = randInt(-4, 4);
  return {
    id,
    mechanic: 'coordinate-grid',
    prompt: `จงลงจุดพิกัด (${x}, ${y}) บนระนาบพิกัดฉาก`,
    coordinateData: {
      mode: 'plot-point',
      min: -5,
      max: 5,
      targets: [{ x, y }],
    },
    explanation: `เริ่มจากจุด (0, 0) เดินตามแกน X ไป ${x} หน่วย และแกน Y ไป ${y} หน่วย`,
  };
}

function genGr2(id: string, index: number): Question {
  const mode = index % 2;
  if (mode === 0) {
    const q = randInt(1, 4);
    const x = q === 1 || q === 4 ? randInt(1, 5) : -randInt(1, 5);
    const y = q === 1 || q === 2 ? randInt(1, 5) : -randInt(1, 5);
    return buildChoiceQuestion(
      id,
      `จุด (${x}, ${y}) อยู่ในจตุภาคใด?`,
      `จตุภาคที่ ${q}`,
      [1, 2, 3, 4].filter((n) => n !== q).map((n) => `จตุภาคที่ ${n}`),
      `x = ${x} (${x > 0 ? '+' : '-'}), y = ${y} (${y > 0 ? '+' : '-'}) จึงอยู่ในจตุภาคที่ ${q}`
    );
  }
  const m = pick([-2, -1, 1, 2, 3]);
  const c = randInt(-3, 4);
  const x = randInt(-2, 3);
  const y = m * x + c;
  const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
  const { correctStr, distractors } = buildNumericChoices(y);
  return buildChoiceQuestion(
    id,
    `สมการเชิงเส้น y = ${m === 1 ? '' : m === -1 ? '-' : m}x${cStr} เมื่อ x = ${x} ค่า y เท่ากับข้อใด?`,
    `y = ${correctStr}`,
    distractors.map((d) => `y = ${d}`),
    `แทนค่า x = ${x} จะได้ y = ${m}(${x})${cStr} = ${y}`
  );
}

function genGr3(id: string): Question {
  const m = pick([-2, -1, 0, 1, 2]);
  const c = randInt(-2, 2);
  const validXs: number[] = [];
  for (let x = -4; x <= 4; x++) {
    const y = m * x + c;
    if (y >= -5 && y <= 5) validXs.push(x);
  }
  const x1 = validXs[0];
  const x2 = validXs[validXs.length - 1];
  const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
  const eq = m === 0 ? `y = ${c}` : `y = ${m === 1 ? '' : m === -1 ? '-' : m}x${cStr}`;
  return {
    id,
    mechanic: 'coordinate-grid',
    prompt: `จงลงจุด 2 จุดที่อยู่บนเส้นตรง ${eq} เพื่อสร้างกราฟเส้นตรง`,
    coordinateData: {
      mode: 'plot-line',
      min: -5,
      max: 5,
      targets: [
        { x: x1, y: m * x1 + c },
        { x: x2, y: m * x2 + c },
      ],
      hintEquation: eq,
    },
    explanation: `เช่นจุด (${x1}, ${m * x1 + c}) และ (${x2}, ${m * x2 + c}) เมื่อเชื่อมกันจะได้เส้นตรง ${eq}`,
  };
}

function genGr4(id: string, index: number): Question {
  if (index % 2 === 0) return genGr3(id);
  const rate = randInt(20, 60);
  const base = pick([0, 20, 35, 50]);
  const hrs = randInt(2, 6);
  const total = rate * hrs + base;
  const { correctStr, distractors } = buildNumericChoices(total, 'บาท');
  return buildChoiceQuestion(
    id,
    `ค่าบริการจอดรถมีค่าแรกเข้า ${base} บาท บวกชั่วโมงละ ${rate} บาท หากจอด ${hrs} ชั่วโมง ต้องจ่ายกี่บาท?`,
    correctStr,
    distractors,
    `จากสมการ y = ${rate}x + ${base} แทน x = ${hrs} ได้ ${rate}(${hrs}) + ${base} = ${total} บาท`
  );
}

// ---------- Chapter 4: สถิติ (1) ----------

function genSt1(id: string, index: number): Question {
  if (index % 2 === 0) {
    const items = [
      { prompt: 'ข้อมูล "สีที่นักเรียนชอบ" เป็นข้อมูลประเภทใด?', ans: 'ข้อมูลเชิงคุณภาพ' },
      { prompt: 'ข้อมูล "น้ำหนักของนักเรียน (กิโลกรัม)" เป็นข้อมูลประเภทใด?', ans: 'ข้อมูลเชิงปริมาณ' },
      { prompt: 'ข้อมูล "จังหวัดที่เกิด" เป็นข้อมูลประเภทใด?', ans: 'ข้อมูลเชิงคุณภาพ' },
      { prompt: 'ข้อมูล "จำนวนหนังสือที่อ่านใน 1 เดือน" เป็นข้อมูลประเภทใด?', ans: 'ข้อมูลเชิงปริมาณ' },
    ];
    const picked = pick(items);
    return buildChoiceQuestion(
      id,
      picked.prompt,
      picked.ans,
      ['ข้อมูลเชิงคุณภาพ', 'ข้อมูลเชิงปริมาณ', 'ข้อมูลลำดับขั้น', 'ข้อมูลไม่ต่อเนื่อง'].filter(
        (o) => o !== picked.ans
      ),
      `${picked.ans} เพราะ${picked.ans === 'ข้อมูลเชิงปริมาณ' ? 'วัดเป็นตัวเลขที่นำมาคำนวณได้' : 'บอกลักษณะหรือหมวดหมู่ ไม่ใช่ปริมาณเชิงตัวเลข'}`
    );
  }
  const target = randInt(1, 5);
  const raw: number[] = [];
  const total = randInt(10, 14);
  for (let i = 0; i < total; i++) {
    raw.push(randInt(1, 5));
  }
  const freq = raw.filter((v) => v === target).length;
  const { correctStr, distractors } = buildNumericChoices(freq, 'ครั้ง');
  return buildChoiceQuestion(
    id,
    `จากข้อมูลคะแนน: ${raw.join(', ')} ความถี่ของคะแนน ${target} มีค่าเท่าใด?`,
    correctStr,
    distractors,
    `นับจำนวนครั้งที่เลข ${target} ปรากฏในชุดข้อมูล ได้ทั้งหมด ${freq} ครั้ง`
  );
}

function genSt2(id: string, index: number): Question {
  const isLine = index % 2 === 1;
  const unit = isLine ? 'ชิ้น' : 'คน';
  const labels = isLine
    ? ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.']
    : ['ห้อง 1/1', 'ห้อง 1/2', 'ห้อง 1/3', 'ห้อง 1/4'];
  const values = labels.map(() => randInt(15, 55));
  const maxVal = Math.max(...values);
  const minVal = Math.min(...values);
  const diff = maxVal - minVal;

  if (index % 3 === 0) {
    const sum = values.reduce((a, b) => a + b, 0);
    const { correctStr, distractors } = buildNumericChoices(sum, unit);
    const options = shuffle([correctStr, ...distractors]);
    return {
      id,
      mechanic: 'chart-analysis',
      prompt: 'จากแผนภูมิ ผลรวมของข้อมูลทั้งหมดมีค่าเท่าใด?',
      chartData: {
        chartType: isLine ? 'line' : 'bar',
        title: isLine ? 'ยอดขายสินค้ารายเดือน' : 'จำนวนนักเรียนแต่ละห้อง',
        unit,
        data: labels.map((l, i) => ({ label: l, value: values[i] })),
        inputType: 'choice',
        options,
        answer: correctStr,
      },
      explanation: `นำค่าทั้งหมดมาบวกกัน: ${values.join(' + ')} = ${sum} ${unit}`,
    };
  }

  const { correctStr, distractors } = buildNumericChoices(diff, unit);
  const options = shuffle([correctStr, ...distractors]);
  return {
    id,
    mechanic: 'chart-analysis',
    prompt: 'จากแผนภูมิ ค่าสูงสุดและค่าต่ำสุดต่างกันอยู่เท่าใด?',
    chartData: {
      chartType: isLine ? 'line' : 'bar',
      title: isLine ? 'ยอดขายสินค้ารายเดือน' : 'จำนวนนักเรียนแต่ละห้อง',
      unit,
      data: labels.map((l, i) => ({ label: l, value: values[i] })),
      inputType: 'choice',
      options,
      answer: correctStr,
    },
    explanation: `ค่าสูงสุดคือ ${maxVal} และค่าต่ำสุดคือ ${minVal} ต่างกัน ${maxVal} - ${minVal} = ${diff} ${unit}`,
  };
}

function genSt3(id: string): Question {
  const presets = [
    [40, 30, 20, 10],
    [45, 25, 20, 10],
    [50, 20, 20, 10],
    [35, 30, 25, 10],
  ];
  const pcts = pick(presets);
  const totalPeople = pick([100, 200, 300, 400]);
  const labels = ['คณิตศาสตร์', 'วิทยาศาสตร์', 'ภาษาอังกฤษ', 'ศิลปะ'];
  const colors = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6'];
  const targetIdx = randInt(0, 3);
  const ans = (totalPeople * pcts[targetIdx]) / 100;
  const { correctStr, distractors } = buildNumericChoices(ans, 'คน');
  const options = shuffle([correctStr, ...distractors]);
  return {
    id,
    mechanic: 'chart-analysis',
    prompt: `แผนภูมิรูปวงกลมแสดงวิชาที่นักเรียน ${totalPeople} คนชอบมากที่สุด มีผู้ชอบวิชา "${labels[targetIdx]}" กี่คน?`,
    chartData: {
      chartType: 'pie',
      title: 'วิชาที่นักเรียนชอบ',
      unit: '%',
      data: labels.map((l, i) => ({ label: l, value: pcts[i], color: colors[i] })),
      inputType: 'choice',
      options,
      answer: correctStr,
    },
    explanation: `${pcts[targetIdx]}% ของ ${totalPeople} คน = (${pcts[targetIdx]}/100) × ${totalPeople} = ${ans} คน`,
  };
}

function genSt4(id: string, index: number): Question {
  const m = index % 3;
  if (m === 0) return genSt2(id, index);
  if (m === 1) return genSt3(id);
  return genSt1(id, 1);
}

const GENERATORS: Record<string, (id: string, index: number) => Question> = {
  'eq-1': (id) => genEq1(id),
  'eq-2': genEq2,
  'eq-3': genEq3,
  'eq-4': genEq4,
  'eq-5': genEq5,
  'rat-1': genRat1,
  'rat-2': genRat2,
  'rat-3': genRat3,
  'rat-4': genRat4,
  'gr-1': (id) => genGr1(id),
  'gr-2': genGr2,
  'gr-3': (id) => genGr3(id),
  'gr-4': genGr4,
  'st-1': genSt1,
  'st-2': genSt2,
  'st-3': (id) => genSt3(id),
  'st-4': genSt4,
};

export function generateNextQuestion(
  stageId: string,
  index: number,
  fallbackQuestions: Question[] = []
): Question {
  const generator = GENERATORS[stageId];
  if (!generator) {
    const fb = fallbackQuestions[index % Math.max(1, fallbackQuestions.length)];
    return fb
      ? { ...fb, id: `${stageId}-fb-${Date.now()}-${index}` }
      : genEq5(`${stageId}-gen-${Date.now()}-${index}`, index);
  }
  return generator(`${stageId}-gen-${Date.now()}-${index}`, index);
}

export function generateStageQuestions(
  stageId: string,
  count: number,
  fallbackQuestions: Question[] = []
): Question[] {
  const safeCount = Math.max(1, Math.min(30, Math.round(count)));
  const generator = GENERATORS[stageId];
  if (!generator) {
    return fallbackQuestions.slice(0, safeCount);
  }
  const seed = Date.now();
  const result: Question[] = [];
  for (let i = 0; i < safeCount; i++) {
    result.push(generator(`${stageId}-gen-${seed}-${i}`, i));
  }
  return result;
}
