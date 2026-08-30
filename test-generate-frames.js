// Standalone test of the generateFrames logic to find why buttons don't work
const SAMPLE_ARRAY = [5, 3, 8, 1, 9, 2, 7, 4, 6];

const GRAPH = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E']
};

function generateFrames(algo, arr, target) {
  const frames = [];
  const current = [...arr];

  const push = (extra = {}) => {
    frames.push({ arr: [...current], ...extra });
  };

  if (algo === 'bubbleSort') {
    const n = current.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        push({ comparing: [j, j + 1] });
        if (current[j] > current[j + 1]) {
          [current[j], current[j + 1]] = [current[j + 1], current[j]];
          push({ comparing: [j, j + 1], swapped: true });
        }
      }
    }
    push({ done: true });
  }

  if (algo === 'quickSort') {
    const partition = (low, high) => {
      const pivot = current[high];
      let i = low - 1;
      push({ pivot: high, low, high });
      for (let j = low; j < high; j++) {
        if (current[j] <= pivot) {
          i++;
          [current[i], current[j]] = [current[j], current[i]];
          push({ pivot: high, comparing: [i, j], low, high });
        }
      }
      [current[i + 1], current[high]] = [current[high], current[i + 1]];
      push({ pivot: i + 1, low, high });
      return i + 1;
    };
    const quick = (low, high) => {
      if (low < high) {
        const p = partition(low, high);
        quick(low, p - 1);
        quick(p + 1, high);
      }
    };
    quick(0, current.length - 1);
    push({ done: true });
  }

  if (algo === 'binarySearch') {
    let left = 0;
    let right = current.length - 1;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      push({ mid, left, right, search: target });
      if (current[mid] === target) {
        push({ mid, found: true, left, right, search: target });
        return frames;
      }
      if (current[mid] < target) left = mid + 1;
      else right = mid - 1;
    }
    push({ found: false, search: target });
  }

  if (algo === 'dfs' || algo === 'bfs') {
    const visited = new Set();
    const order = [];
    if (algo === 'dfs') {
      const stack = ['A'];
      while (stack.length) {
        const node = stack.pop();
        if (!visited.has(node)) {
          visited.add(node);
          order.push(node);
          push({ graphVisited: [...visited], current: node });
          for (let i = GRAPH[node].length - 1; i >= 0; i--) {
            if (!visited.has(GRAPH[node][i])) stack.push(GRAPH[node][i]);
          }
        }
      }
    } else {
      const queue = ['A'];
      visited.add('A');
      while (queue.length) {
        const node = queue.shift();
        order.push(node);
        push({ graphVisited: [...visited], current: node });
        for (const neighbor of GRAPH[node]) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
    }
    push({ graphVisited: [...visited], done: true });
  }

  return frames;
}

// Test all 5 algorithms
const algos = ['bubbleSort', 'quickSort', 'binarySearch', 'dfs', 'bfs'];
const testArrays = [
  SAMPLE_ARRAY,
  [5],           // single element
  [3, 3, 1, 3, 2], // duplicates
  []             // empty
];

let allPass = true;
for (const algo of algos) {
  for (const arr of testArrays) {
    try {
      const frames = generateFrames(algo, arr, 7);
      const ok = frames.length > 0;
      if (!ok) {
        console.log(`FAIL: ${algo} with [${arr}] returned ${frames.length} frames`);
        allPass = false;
      } else {
        console.log(`OK:   ${algo} with [${arr}] -> ${frames.length} frames`);
      }
    } catch (e) {
      console.log(`ERROR: ${algo} with [${arr}] threw: ${e.message}`);
      allPass = false;
    }
  }
}

console.log(allPass ? '\nALL TESTS PASSED' : '\nSOME TESTS FAILED');