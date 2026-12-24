// 競争アニメーション用のアルゴリズム。1回比べるごとに yield する。

/** いま比べているところ。lo と hi は、二分探索でまだ残っている範囲 */
export interface Look {
  at: number[];
  lo?: number;
  hi?: number;
}

export type Steps = Generator<Look, number | void>;

export function* linearSearch(data: number[], target: number): Steps {
  for (let i = 0; i < data.length; i++) {
    yield { at: [i], lo: i };
    if (data[i] === target) return i;
  }
  return -1;
}

export function* binarySearch(data: number[], target: number): Steps {
  let lo = 0;
  let hi = data.length - 1;
  while (lo <= hi) {
    const middle = Math.floor((lo + hi) / 2);
    yield { at: [middle], lo, hi };
    if (data[middle] === target) return middle;
    if (data[middle] < target) lo = middle + 1;
    else hi = middle - 1;
  }
  return -1;
}

/** 課題と同じ、毎回最後まで比べるバブルソート */
export function* bubbleSort(data: number[]): Steps {
  for (let n = 0; n < data.length - 1; n++) {
    for (let i = 0; i < data.length - 1; i++) {
      yield { at: [i, i + 1] };
      if (data[i] > data[i + 1]) [data[i], data[i + 1]] = [data[i + 1], data[i]];
    }
  }
}

export function* selectionSort(data: number[]): Steps {
  for (let i = 0; i < data.length - 1; i++) {
    let small = i;
    for (let j = i + 1; j < data.length; j++) {
      yield { at: [small, j] };
      if (data[j] < data[small]) small = j;
    }
    [data[i], data[small]] = [data[small], data[i]];
  }
}

export function* mergeSort(data: number[]): Steps {
  yield* mergePart(data, 0, data.length);
}

function* mergePart(data: number[], from: number, to: number): Steps {
  if (to - from < 2) return;
  const middle = Math.floor((from + to) / 2);
  yield* mergePart(data, from, middle);
  yield* mergePart(data, middle, to);
  const merged: number[] = [];
  let a = from;
  let b = middle;
  while (a < middle && b < to) {
    yield { at: [a, b] };
    merged.push(data[a] <= data[b] ? data[a++] : data[b++]);
  }
  while (a < middle) merged.push(data[a++]);
  while (b < to) merged.push(data[b++]);
  merged.forEach((value, i) => (data[from + i] = value));
}
