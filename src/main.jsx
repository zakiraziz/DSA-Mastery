import React, { useState, useEffect, useRef } from 'react';
import './style.css';

/* ============================================================
   Z3 DSA Mastery - Professional Edition
   ============================================================ */

/* ------------------------- Constants ------------------------- */
const STORAGE_KEY = 'z3-dsa-problem-tracker';
const THEME_KEY = 'z3-dsa-theme';

const SAMPLE_ARRAY = [5, 3, 8, 1, 9, 2, 7, 4, 6];

const GRAPH = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E']
};

const ALGO_META = {
  bubbleSort: {
    name: 'Bubble Sort',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if out of order.',
    time: 'O(n²)', space: 'O(1)',
    best: 'O(n)', worst: 'O(n²)',
    category: 'Sorting', icon: '🔄', color: '#4fc3f7',
    steps: [
      'Compare adjacent elements',
      'Swap if they are in wrong order',
      'Repeat for each pass through the array',
      'Largest elements "bubble" to the end'
    ]
  },
  quickSort: {
    name: 'Quick Sort',
    description: 'Divide-and-conquer sorting using a pivot element to partition the array.',
    time: 'O(n log n)', space: 'O(log n)',
    best: 'O(n log n)', worst: 'O(n²)',
    category: 'Sorting', icon: '⚡', color: '#ff8a65',
    steps: [
      'Choose a pivot element',
      'Partition: smaller elements left, larger right',
      'Recursively sort each partition',
      'Combine results'
    ]
  },
  binarySearch: {
    name: 'Binary Search',
    description: 'Finds a target in a sorted array by halving the search range each step.',
    time: 'O(log n)', space: 'O(1)',
    best: 'O(1)', worst: 'O(log n)',
    category: 'Searching', icon: '🎯', color: '#81c784',
    steps: [
      'Find the middle element',
      'Compare with target',
      'Eliminate half the search space',
      'Repeat until found or range empty'
    ]
  },
  dfs: {
    name: 'DFS (Depth-First Search)',
    description: 'Explores a graph as far as possible along each branch before backtracking.',
    time: 'O(V+E)', space: 'O(V)',
    best: 'O(V+E)', worst: 'O(V+E)',
    category: 'Graph', icon: '🌲', color: '#ba68c8',
    steps: [
      'Start at root node',
      'Explore as deep as possible',
      'Backtrack when no unvisited neighbors',
      'Uses stack (or recursion)'
    ]
  },
  bfs: {
    name: 'BFS (Breadth-First Search)',
    description: 'Explores neighbor nodes level by level before moving deeper.',
    time: 'O(V+E)', space: 'O(V)',
    best: 'O(V+E)', worst: 'O(V+E)',
    category: 'Graph', icon: '🌊', color: '#ffd54f',
    steps: [
      'Start at root node',
      'Visit all neighbors first',
      'Move to next level',
      'Uses queue data structure'
    ]
  }
};

const ALGO_CODE = {
  bubbleSort: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}`,
  quickSort: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    const p = partition(arr, low, high);
    quickSort(arr, low, p - 1);
    quickSort(arr, p + 1, high);
  }
  return arr;
}

function partition(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`,
  binarySearch: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
  dfs: `function dfs(graph, start) {
  const visited = new Set();
  const result = [];

  function traverse(node) {
    visited.add(node);
    result.push(node);
    for (const neighbor of graph[node]) {
      if (!visited.has(neighbor)) {
        traverse(neighbor);
      }
    }
  }

  traverse(start);
  return result;
}`,
  bfs: `function bfs(graph, start) {
  const visited = new Set([start]);
  const queue = [start];
  const result = [];

  while (queue.length > 0) {
    const node = queue.shift();
    result.push(node);
    for (const neighbor of graph[node]) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return result;
}`
};

const QUIZ_QUESTIONS = [
  {
    question: "What is the time complexity of Bubble Sort in the worst case?",
    options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
    answer: 2,
    explanation: "Bubble Sort has O(n²) time complexity in the worst case because it uses nested loops, each iterating through the array."
  },
  {
    question: "Which data structure does DFS use?",
    options: ["Queue", "Stack (recursion)", "Heap", "Hash Table"],
    answer: 1,
    explanation: "DFS uses a stack (or recursion, which uses the call stack) to keep track of nodes to visit."
  },
  {
    question: "What is the time complexity of Binary Search?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    answer: 1,
    explanation: "Binary Search halves the search space each step, giving O(log n) time complexity."
  },
  {
    question: "Which sorting algorithm is NOT in-place?",
    options: ["Bubble Sort", "Quick Sort", "Merge Sort", "Selection Sort"],
    answer: 2,
    explanation: "Merge Sort requires O(n) extra space for the temporary arrays, making it not in-place."
  },
  {
    question: "What is the space complexity of BFS?",
    options: ["O(1)", "O(log n)", "O(V)", "O(V²)"],
    answer: 2,
    explanation: "BFS uses a queue that can hold up to V vertices in the worst case, giving O(V) space complexity."
  }
];

const PRACTICE_PROBLEMS = [
  { id: 1, title: 'Two Sum', difficulty: 'Easy', topic: 'Arrays', link: 'https://leetcode.com/problems/two-sum/', solved: false },
  { id: 2, title: 'Valid Parentheses', difficulty: 'Easy', topic: 'Strings', link: 'https://leetcode.com/problems/valid-parentheses/', solved: false },
  { id: 3, title: 'Merge Two Sorted Lists', difficulty: 'Easy', topic: 'Linked List', link: 'https://leetcode.com/problems/merge-two-sorted-lists/', solved: false },
  { id: 4, title: 'Maximum Subarray', difficulty: 'Medium', topic: 'Arrays', link: 'https://leetcode.com/problems/maximum-subarray/', solved: false },
  { id: 5, title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', topic: 'Trees', link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', solved: false },
  { id: 6, title: 'Number of Islands', difficulty: 'Medium', topic: 'Graphs', link: 'https://leetcode.com/problems/number-of-islands/', solved: false },
  { id: 7, title: 'Climbing Stairs', difficulty: 'Easy', topic: 'DP', link: 'https://leetcode.com/problems/climbing-stairs/', solved: false },
  { id: 8, title: 'Longest Palindromic Substring', difficulty: 'Medium', topic: 'Strings', link: 'https://leetcode.com/problems/longest-palindromic-substring/', solved: false },
  { id: 9, title: 'Course Schedule', difficulty: 'Medium', topic: 'Graphs', link: 'https://leetcode.com/problems/course-schedule/', solved: false },
  { id: 10, title: 'Coin Change', difficulty: 'Medium', topic: 'DP', link: 'https://leetcode.com/problems/coin-change/', solved: false }
];

/* ------------------------- Problem Tracker ------------------------- */
const SEED_PROBLEMS = { arrays: 3, strings: 2, trees: 2, graphs: 2, dp: 1 };

function loadTracker() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...SEED_PROBLEMS, ...parsed };
    }
  } catch (e) { /* ignore */ }
  return { ...SEED_PROBLEMS };
}

function ProblemTracker({ darkMode }) {
  const [topics, setTopics] = useState(loadTracker);
  const [input, setInput] = useState('');

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(topics)); } catch (e) { /* ignore */ }
  }, [topics]);

  const addProblem = (topic) => {
    const key = topic.toLowerCase().trim();
    if (!key) return;
    setTopics((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
    setInput('');
  };

  const resetTracker = () => {
    if (window.confirm('Reset all problem counts?')) {
      setTopics({ arrays: 0, strings: 0, trees: 0, graphs: 0, dp: 0 });
    }
  };

  const total = Object.values(topics).reduce((a, b) => a + b, 0);

  return (
    <div className={`problem-tracker ${darkMode ? 'dark' : ''}`}>
      <div className="tracker-header">
        <h3>📊 Problem Tracker</h3>
        <span className="tracker-total">{total} solved</span>
      </div>
      <div className="tracker-body">
        <div className="tracker-input-row">
          <input
            className="topic-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addProblem(input); }}
            placeholder="Enter topic (e.g. arrays, strings, trees...)"
          />
          <button className="btn btn-primary btn-sm" onClick={() => addProblem(input)}>+</button>
        </div>
        <div className="topic-list">
          {Object.entries(topics).map(([key, count]) => (
            <div className="topic-list-item" key={key}>
              <span className="topic-name">{key}</span>
              <div className="topic-progress">
                <div className="topic-progress-fill" style={{ width: `${Math.min((count / 30) * 100, 100)}%` }} />
              </div>
              <span className="topic-count">{count}/30</span>
              <button className="btn-icon" onClick={() => setTopics(prev => ({ ...prev, [key]: Math.max(0, prev[key] - 1) }))}>−</button>
              <button className="btn-icon" onClick={() => setTopics(prev => ({ ...prev, [key]: prev[key] + 1 }))}>+</button>
            </div>
          ))}
        </div>
        <button className="btn btn-danger btn-sm" onClick={resetTracker}>Reset All</button>
      </div>
    </div>
  );
}

/* ------------------------- Algorithms ------------------------- */
function generateFrames(algo, arr, target) {
  const frames = [];
  const current = [...arr];

  const push = (extra = {}) => {
    frames.push({ arr: [...current], ...extra });
  };

  if (algo === 'bubbleSort') {
    const n = current.length;
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j++) {
        push({ comparing: [j, j + 1] });
        if (current[j] > current[j + 1]) {
          [current[j], current[j + 1]] = [current[j + 1], current[j]];
          swapped = true;
          push({ comparing: [j, j + 1], swapped: true });
        }
      }
      if (!swapped) break;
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

/* ------------------------- Code Viewer ------------------------- */
function CodeViewer({ code, darkMode }) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`code-viewer ${darkMode ? 'dark' : ''}`}>
      <div className="code-header">
        <span className="code-dots">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </span>
        <span className="code-title">solution.js</span>
        <button className="btn btn-sm btn-copy" onClick={copyCode}>
          {copied ? '✓ Copied!' : '📋 Copy'}
        </button>
      </div>
      <pre className="code-block">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* ------------------------- Quiz Mode ------------------------- */
function QuizMode({ darkMode, onClose }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const question = QUIZ_QUESTIONS[current];

  const handleAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === question.answer) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (current + 1 < QUIZ_QUESTIONS.length) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  const resetQuiz = () => {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setShowResult(false);
  };

  if (showResult) {
    const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
    return (
      <div className={`quiz-modal ${darkMode ? 'dark' : ''}`}>
        <div className="quiz-modal-content">
          <h2>🎉 Quiz Complete!</h2>
          <div className="quiz-score-circle" style={{ background: `conic-gradient(#4caf50 ${pct}%, #e0e0e0 ${pct}%)` }}>
            <div className="quiz-score-inner">
              <span className="quiz-score-num">{score}/{QUIZ_QUESTIONS.length}</span>
              <span className="quiz-score-pct">{pct}%</span>
            </div>
          </div>
          <p className="quiz-result-msg">
            {pct === 100 ? 'Perfect score! You\'re a DSA master! 🏆' :
             pct >= 80 ? 'Excellent work! 🌟' :
             pct >= 60 ? 'Good job! Keep practicing! 💪' :
             pct >= 40 ? 'Nice try! Review and try again! 📚' : 'Keep learning! You got this! 🚀'}
          </p>
          <div className="quiz-actions">
            <button className="btn btn-primary" onClick={resetQuiz}>Try Again</button>
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`quiz-modal ${darkMode ? 'dark' : ''}`}>
      <div className="quiz-modal-content">
        <div className="quiz-header">
          <h2>🧠 Quiz Mode</h2>
          <span className="quiz-progress">Question {current + 1}/{QUIZ_QUESTIONS.length}</span>
        </div>
        <div className="quiz-progress-bar">
          <div className="quiz-progress-fill" style={{ width: `${((current + (selected !== null ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%` }} />
        </div>
        <p className="quiz-question">{question.question}</p>
        <div className="quiz-options">
          {question.options.map((opt, idx) => (
            <button
              key={idx}
              className={`quiz-option ${selected === idx ? (idx === question.answer ? 'correct' : 'wrong') : ''} ${selected !== null && idx === question.answer ? 'correct' : ''}`}
              onClick={() => handleAnswer(idx)}
              disabled={selected !== null}
            >
              <span className="quiz-option-letter">{String.fromCharCode(65 + idx)}</span>
              {opt}
              {selected === idx && idx === question.answer && <span className="quiz-check">✓</span>}
              {selected === idx && idx !== question.answer && <span className="quiz-x">✗</span>}
            </button>
          ))}
        </div>
        {selected !== null && (
          <div className="quiz-explanation">
            <strong>{selected === question.answer ? '✅ Correct! ' : '❌ Not quite. '}</strong>
            {question.explanation}
          </div>
        )}
        {selected !== null && (
          <button className="btn btn-primary quiz-next" onClick={nextQuestion}>
            {current + 1 < QUIZ_QUESTIONS.length ? 'Next Question →' : 'See Results'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------- Home Page ------------------------- */
function HomePage({ darkMode, onNavigate }) {
  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Master Data Structures & Algorithms
          </h1>
          <p className="hero-subtitle">
            Interactive visualizations, curated practice problems, and progress tracking — everything you need to ace your coding interviews.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => onNavigate('visualizer')}>
              🚀 Start Visualizing
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => onNavigate('learn')}>
              📚 Learn Algorithms
            </button>
          </div>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <span className="stat-number">5</span>
            <span className="stat-label">Algorithms</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">150</span>
            <span className="stat-label">Problems</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">5</span>
            <span className="stat-label">Topics</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">100%</span>
            <span className="stat-label">Free</span>
          </div>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Why Z3 DSA Mastery?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">🎯</span>
            <h3>Interactive Visualizations</h3>
            <p>Watch algorithms come to life with step-by-step animations and color-coded states.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📚</span>
            <h3>Comprehensive Learning</h3>
            <p>Learn the theory, see the code, and understand the complexity analysis for each algorithm.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📊</span>
            <h3>Progress Tracking</h3>
            <p>Track your solved problems by topic and stay motivated with visual progress bars.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🧠</span>
            <h3>Quiz Mode</h3>
            <p>Test your knowledge with interactive quizzes and get instant feedback with explanations.</p>
          </div>
        </div>
      </section>

      <section className="algorithms-preview">
        <h2 className="section-title">Explore Algorithms</h2>
        <div className="algo-cards">
          {Object.entries(ALGO_META).map(([key, meta]) => (
            <div className="algo-card" key={key} style={{ borderTop: `4px solid ${meta.color}` }}>
              <span className="algo-card-icon">{meta.icon}</span>
              <h3>{meta.name}</h3>
              <p>{meta.description}</p>
              <div className="algo-card-meta">
                <span className="badge" style={{ background: meta.color + '22', color: meta.color }}>{meta.category}</span>
                <span className="complexity-inline">⏱ {meta.time}</span>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => onNavigate('visualizer', key)}>
                Visualize →
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------- Learn Page ------------------------- */
function LearnPage({ darkMode, onNavigate }) {
  const [selectedAlgo, setSelectedAlgo] = useState('bubbleSort');
  const meta = ALGO_META[selectedAlgo];

  return (
    <div className="page learn-page">
      <h1 className="page-title">📚 Learn Algorithms</h1>
      <p className="page-subtitle">Deep dive into each algorithm with theory, code, and complexity analysis.</p>

      <div className="learn-layout">
        <div className="learn-sidebar">
          {Object.entries(ALGO_META).map(([key, m]) => (
            <button
              key={key}
              className={`learn-nav-item ${selectedAlgo === key ? 'active' : ''}`}
              onClick={() => setSelectedAlgo(key)}
            >
              <span className="learn-nav-icon">{m.icon}</span>
              <span className="learn-nav-name">{m.name}</span>
            </button>
          ))}
        </div>

        <div className="learn-content">
          <div className="card learn-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="algo-icon" style={{ background: meta.color + '22', color: meta.color }}>{meta.icon}</span>
                {meta.name}
              </h2>
              <span className="badge" style={{ background: meta.color + '22', color: meta.color }}>{meta.category}</span>
            </div>

            <p className="algo-desc">{meta.description}</p>

            <div className="complexity-row">
              <div className="complexity-badge">
                <span className="complexity-label">Time</span>
                <span className="complexity-value">{meta.time}</span>
              </div>
              <div className="complexity-badge">
                <span className="complexity-label">Space</span>
                <span className="complexity-value">{meta.space}</span>
              </div>
              <div className="complexity-badge">
                <span className="complexity-label">Best</span>
                <span className="complexity-value">{meta.best}</span>
              </div>
              <div className="complexity-badge">
                <span className="complexity-label">Worst</span>
                <span className="complexity-value">{meta.worst}</span>
              </div>
            </div>

            <div className="learn-steps">
              <h3>How it works:</h3>
              <ol className="steps-list">
                {meta.steps.map((step, i) => (
                  <li key={i} className="step-item">
                    <span className="step-number">{i + 1}</span>
                    <span className="step-text">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="learn-code">
              <h3>Implementation:</h3>
              <CodeViewer code={ALGO_CODE[selectedAlgo]} darkMode={darkMode} />
            </div>

            <div className="learn-actions">
              <button className="btn btn-primary" onClick={() => onNavigate('visualizer', selectedAlgo)}>
                ▶ Visualize This Algorithm
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Practice Page ------------------------- */
function PracticePage({ darkMode }) {
  const [problems, setProblems] = useState(PRACTICE_PROBLEMS);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];
  const topics = ['All', 'Arrays', 'Strings', 'Linked List', 'Trees', 'Graphs', 'DP'];

  const filteredProblems = problems.filter((p) => {
    const matchesFilter = filter === 'All' || p.difficulty === filter || p.topic === filter;
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const solvedCount = problems.filter((p) => p.solved).length;

  const toggleSolved = (id) => {
    setProblems(problems.map((p) => p.id === id ? { ...p, solved: !p.solved } : p));
  };

  return (
    <div className="page practice-page">
      <h1 className="page-title">💪 Practice Problems</h1>
      <p className="page-subtitle">Curated LeetCode problems to sharpen your skills.</p>

      <div className="practice-stats">
        <div className="stat-card small">
          <span className="stat-number">{solvedCount}/{problems.length}</span>
          <span className="stat-label">Solved</span>
        </div>
        <div className="stat-card small">
          <span className="stat-number">{problems.length - solvedCount}</span>
          <span className="stat-label">Remaining</span>
        </div>
        <div className="stat-card small">
          <span className="stat-number">{Math.round((solvedCount / problems.length) * 100)}%</span>
          <span className="stat-label">Progress</span>
        </div>
      </div>

      <div className="practice-controls">
        <div className="filter-tabs">
          {difficulties.map((d) => (
            <button
              key={d}
              className={`filter-tab ${filter === d ? 'active' : ''}`}
              onClick={() => setFilter(d)}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="filter-tabs">
          {topics.map((t) => (
            <button
              key={t}
              className={`filter-tab ${filter === t ? 'active' : ''}`}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          className="search-input"
          type="text"
          placeholder="🔍 Search problems..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="problems-list">
        {filteredProblems.map((problem) => (
          <div className={`problem-card ${problem.solved ? 'solved' : ''}`} key={problem.id}>
            <div className="problem-info">
              <h3 className="problem-title">{problem.title}</h3>
              <div className="problem-tags">
                <span className={`difficulty-badge ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
                <span className="topic-badge">{problem.topic}</span>
              </div>
            </div>
            <div className="problem-actions">
              <a href={problem.link} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                Open ↗
              </a>
              <button
                className={`btn btn-sm ${problem.solved ? 'btn-success' : 'btn-secondary'}`}
                onClick={() => toggleSolved(problem.id)}
              >
                {problem.solved ? '✓ Solved' : 'Mark Solved'}
              </button>
            </div>
          </div>
        ))}
        {filteredProblems.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <p>No problems found. Try a different filter or search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------- About Page ------------------------- */
function AboutPage({ darkMode }) {
  return (
    <div className="page about-page">
      <h1 className="page-title">ℹ️ About Z3 DSA Mastery</h1>
      <p className="page-subtitle">Your complete companion for mastering Data Structures and Algorithms.</p>

      <div className="about-content">
        <div className="card about-card">
          <h2>🎯 Our Mission</h2>
          <p>
            Z3 DSA Mastery was created to make learning Data Structures and Algorithms accessible, interactive, and enjoyable.
            We believe that visual learning is the most effective way to understand complex algorithmic concepts.
          </p>
        </div>

        <div className="card about-card">
          <h2>✨ What We Offer</h2>
          <ul className="about-list">
            <li>🔄 <strong>Interactive Visualizations</strong> — Watch algorithms execute step-by-step</li>
            <li>📚 <strong>Comprehensive Guides</strong> — Theory, code, and complexity analysis</li>
            <li>💪 <strong>Curated Problems</strong> — Hand-picked LeetCode problems by topic</li>
            <li>📊 <strong>Progress Tracking</strong> — Monitor your journey to 150 problems</li>
            <li>🧠 <strong>Quiz Mode</strong> — Test and reinforce your understanding</li>
            <li>🌙 <strong>Dark Mode</strong> — Comfortable learning day or night</li>
          </ul>
        </div>

        <div className="card about-card">
          <h2>🚀 Getting Started</h2>
          <ol className="about-steps">
            <li>Start with the <strong>Visualizer</strong> to see algorithms in action</li>
            <li>Dive into the <strong>Learn</strong> section for detailed explanations</li>
            <li>Practice with curated <strong>Problems</strong> on LeetCode</li>
            <li>Track your progress and take <strong>Quizzes</strong> to test yourself</li>
          </ol>
        </div>

        <div className="card about-card">
          <h2>📈 Roadmap</h2>
          <ul className="about-list">
            <li>🔜 More algorithms: Merge Sort, Heap Sort, Dijkstra's, etc.</li>
            <li>🔜 Advanced topics: Dynamic Programming patterns</li>
            <li>🔜 Interview preparation guides</li>
            <li>🔜 Community features and leaderboards</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- Visualizer Page ------------------------- */
function VisualizerPage({ darkMode, initialAlgo }) {
  const [algo, setAlgo] = useState(initialAlgo || 'bubbleSort');
  const [arr, setArr] = useState(SAMPLE_ARRAY);
  const [target, setTarget] = useState(7);
  const [inputText, setInputText] = useState(SAMPLE_ARRAY.join(', '));
  const [frames, setFrames] = useState([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(120);
  const [showCode, setShowCode] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  const timerRef = useRef(null);

  // Regenerate frames when algo/arr/target changes
  useEffect(() => {
    const newFrames = generateFrames(algo, arr, target);
    setFrames(newFrames);
    setFrameIndex(0);
    setPlaying(false);
  }, [algo, arr, target]);

  // Auto-play loop
  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setFrameIndex((idx) => {
          if (idx >= frames.length - 1) {
            setPlaying(false);
            return idx;
          }
          return idx + 1;
        });
      }, speed);
    }
    return () => clearInterval(timerRef.current);
  }, [playing, frames.length, speed]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') { e.preventDefault(); setPlaying(p => !p); }
      if (e.code === 'ArrowRight') { setPlaying(false); setFrameIndex(i => Math.min(i + 1, frames.length - 1)); }
      if (e.code === 'ArrowLeft') { setPlaying(false); setFrameIndex(i => Math.max(i - 1, 0)); }
      if (e.code === 'KeyR') { setPlaying(false); setFrameIndex(0); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [frames.length]);

  const handlePlayPause = () => {
    if (playing) {
      setPlaying(false);
      clearInterval(timerRef.current);
    } else {
      if (frameIndex >= frames.length - 1) setFrameIndex(0);
      setPlaying(true);
    }
  };

  const handleStep = () => {
    setPlaying(false);
    setFrameIndex((idx) => Math.min(idx + 1, frames.length - 1));
  };

  const handleReset = () => {
    setPlaying(false);
    setFrameIndex(0);
  };

  const handleArrayInput = (e) => {
    const text = e.target.value;
    setInputText(text);
    const parsed = text
      .split(',')
      .map((n) => parseInt(n.trim(), 10))
      .filter((n) => !isNaN(n));
    if (parsed.length > 0) setArr(parsed);
  };

  const frame = frames[frameIndex] || { arr };
  const meta = ALGO_META[algo];

  return (
    <div className="page visualizer-page">
      <h1 className="page-title">🎨 Algorithm Visualizer</h1>
      <p className="page-subtitle">Watch algorithms execute step-by-step with interactive controls.</p>

      <div className="card algorithm-card">
        <div className="card-header">
          <h2 className="card-title">
            <span className="algo-icon" style={{ background: meta.color + '22', color: meta.color }}>{meta.icon}</span>
            {meta.name}
          </h2>
          <span className="badge" style={{ background: meta.color + '22', color: meta.color }}>{meta.category}</span>
        </div>
        <p className="algo-desc">{meta.description}</p>

        <div className="complexity-row">
          <div className="complexity-badge" title="Time Complexity">
            <span className="complexity-label">Time</span>
            <span className="complexity-value">{meta.time}</span>
          </div>
          <div className="complexity-badge" title="Space Complexity">
            <span className="complexity-label">Space</span>
            <span className="complexity-value">{meta.space}</span>
          </div>
          <div className="complexity-badge" title="Best Case">
            <span className="complexity-label">Best</span>
            <span className="complexity-value">{meta.best}</span>
          </div>
          <div className="complexity-badge" title="Worst Case">
            <span className="complexity-label">Worst</span>
            <span className="complexity-value">{meta.worst}</span>
          </div>
        </div>

        <div className="controls">
          <div className="algorithm-selector">
            <label className="control-label">Algorithm</label>
            <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
              {Object.entries(ALGO_META).map(([key, m]) => (
                <option key={key} value={key}>{m.icon} {m.name}</option>
              ))}
            </select>
          </div>

          <div className="controls-group">
            <button onClick={handlePlayPause} className={`btn ${playing ? 'btn-pause' : 'btn-play'}`}>
              {playing ? '⏸ Pause' : '▶ Play'}
            </button>
            <button onClick={handleStep} disabled={playing} className="btn btn-secondary">⏭ Step</button>
            <button onClick={handleReset} className="btn btn-secondary">🔄 Reset</button>
            <button onClick={() => setShowCode(!showCode)} className="btn btn-secondary">
              {showCode ? '🙈 Hide Code' : '💻 Show Code'}
            </button>
          </div>

          <div className="speed-control">
            <label className="control-label">Speed: <span className="speed-value">{speed}ms</span></label>
            <input
              className="speed-slider"
              type="range" min="20" max="800" step="20"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="array-input-row">
          <label className="control-label">Array</label>
          <input
            className="topic-input"
            type="text"
            value={inputText}
            onChange={handleArrayInput}
            placeholder="e.g. 5, 3, 8, 1, 9, 2, 7, 4, 6"
          />
          {algo === 'binarySearch' && (
            <>
              <label className="control-label">Target</label>
              <input
                className="target-input"
                type="number"
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </>
          )}
        </div>

        <div className="visualization">
          {algo === 'dfs' || algo === 'bfs' ? (
            <GraphView frame={frame} />
          ) : (
            <BarView frame={frame} target={algo === 'binarySearch' ? target : null} />
          )}
        </div>

        <div className="status-bar">
          <span className="status-text">
            {frame.done ? '✅ Complete!' : frame.found ? `🎯 Found ${target}!` : frame.found === false ? '❌ Not found' : `Step ${Math.min(frameIndex + 1, frames.length)} / ${frames.length}`}
          </span>
          <div className="keyboard-hints">
            <span className="hint"><kbd>Space</kbd> Play/Pause</span>
            <span className="hint"><kbd>←</kbd><kbd>→</kbd> Step</span>
            <span className="hint"><kbd>R</kbd> Reset</span>
          </div>
        </div>
      </div>

      {showCode && (
        <div className="card code-card">
          <CodeViewer code={ALGO_CODE[algo]} darkMode={darkMode} />
        </div>
      )}

      {showQuiz && <QuizMode darkMode={darkMode} onClose={() => setShowQuiz(false)} />}
    </div>
  );
}

/* ------------------------- Bar View ------------------------- */
function BarView({ frame, target }) {
  const arr = frame.arr || [];
  const comparing = frame.comparing || [];
  const pivot = frame.pivot;
  const mid = frame.mid;
  const left = frame.left;
  const right = frame.right;
  const search = frame.search;
  const max = Math.max(...arr, 1);

  return (
    <div className="array-bars">
      {arr.map((value, i) => {
        let bg = '#4fc3f7';
        let transform = '';

        if (frame.done) bg = '#4caf50';
        if (search !== undefined) {
          if (i < left || i > right) { bg = '#e0e0e0'; transform = 'scale(0.8)'; }
          if (i === mid) { bg = '#ff9800'; transform = 'scale(1.1)'; }
          if (frame.found && i === mid) { bg = '#4caf50'; transform = 'scale(1.1)'; }
        }
        if (comparing.includes(i)) {
          bg = frame.swapped ? '#f44336' : '#ffeb3b';
          transform = 'scale(1.1)';
        }
        if (pivot === i) { bg = '#9c27b0'; transform = 'scale(1.1)'; }

        return (
          <div className="bar-wrapper" key={i} style={{ transform }}>
            <div
              className="bar"
              style={{
                height: `${(value / max) * 100}%`,
                background: `linear-gradient(to top, ${bg}, ${bg}dd)`,
                boxShadow: `0 0 8px ${bg}44`,
              }}
            />
            <span className="bar-label">{value}</span>
          </div>
        );
      })}
      {search !== undefined && (
        <div className="target-indicator">
          <span className="target-label">Target: {search}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------- Graph View ------------------------- */
function GraphView({ frame }) {
  const visited = frame.graphVisited || [];
  const current = frame.current;

  return (
    <div className="graph-view">
      <div className="graph-grid">
        {Object.keys(GRAPH).map((node) => {
          const isVisited = visited.includes(node);
          const isCurrent = current === node;
          return (
            <div
              key={node}
              className={`graph-node ${isCurrent ? 'current' : ''} ${isVisited ? 'visited' : ''}`}
              style={{
                backgroundColor: isCurrent ? '#ff9800' : isVisited ? '#4caf50' : '#4fc3f7',
                transform: isCurrent ? 'scale(1.2)' : isVisited ? 'scale(1.05)' : 'scale(1)',
                boxShadow: isCurrent ? '0 0 20px rgba(255, 152, 0, 0.6)' : isVisited ? '0 0 10px rgba(76, 175, 80, 0.4)' : 'none',
              }}
            >
              {node}
            </div>
          );
        })}
      </div>
      <div className="graph-legend">
        <span><span className="dot" style={{ background: '#4fc3f7' }} /> Unvisited</span>
        <span><span className="dot" style={{ background: '#4caf50' }} /> Visited</span>
        <span><span className="dot" style={{ background: '#ff9800' }} /> Current</span>
      </div>
      <div className="graph-order">
        <span className="order-label">Visit order:</span>
        <span className="order-value">{frame.graphVisited ? frame.graphVisited.join(' → ') : '—'}</span>
      </div>
    </div>
  );
}

/* ------------------------- Main App ------------------------- */
function App() {
  const [page, setPage] = useState('home');
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) === 'dark'; } catch (e) { return false; }
  });
  const [initialAlgo, setInitialAlgo] = useState(null);
  const [showTracker, setShowTracker] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme
  useEffect(() => {
    document.body.className = darkMode ? 'dark-mode' : 'light-mode';
    try { localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light'); } catch (e) { /* ignore */ }
  }, [darkMode]);

  const navigate = (target, algo = null) => {
    if (algo) setInitialAlgo(algo);
    setPage(target);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'visualizer', label: 'Visualizer', icon: '🎨' },
    { id: 'learn', label: 'Learn', icon: '📚' },
    { id: 'practice', label: 'Practice', icon: '💪' },
    { id: 'about', label: 'About', icon: 'ℹ️' }
  ];

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <div className="app-bg" />
      <div className="app-container">
        <nav className="navbar">
          <div className="navbar-brand" onClick={() => navigate('home')}>
            <span className="brand-icon">⚡</span>
            <span className="brand-name">Z3 DSA Mastery</span>
          </div>

          <div className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}>
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="nav-actions">
            <button className="btn btn-icon-btn" onClick={() => setShowQuiz(true)} title="Quiz Mode">🧠</button>
            <button className="btn btn-icon-btn" onClick={() => setShowTracker(!showTracker)} title="Problem Tracker">📊</button>
            <button className="btn btn-icon-btn" onClick={() => setDarkMode(!darkMode)} title="Toggle Theme">
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button className="btn btn-icon-btn mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} title="Menu">
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </nav>

        {showTracker && (
          <div className="tracker-drawer">
            <ProblemTracker darkMode={darkMode} />
          </div>
        )}

        <main className="main-content">
          {page === 'home' && <HomePage darkMode={darkMode} onNavigate={navigate} />}
          {page === 'visualizer' && <VisualizerPage darkMode={darkMode} initialAlgo={initialAlgo} />}
          {page === 'learn' && <LearnPage darkMode={darkMode} onNavigate={navigate} />}
          {page === 'practice' && <PracticePage darkMode={darkMode} />}
          {page === 'about' && <AboutPage darkMode={darkMode} />}
        </main>

        <footer className="app-footer">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="brand-icon">⚡</span>
              <span>Z3 DSA Mastery</span>
            </div>
            <p>Master Data Structures & Algorithms · Solve 150 LeetCode problems</p>
            <div className="footer-links">
              <button className="footer-link" onClick={() => navigate('home')}>Home</button>
              <button className="footer-link" onClick={() => navigate('visualizer')}>Visualizer</button>
              <button className="footer-link" onClick={() => navigate('learn')}>Learn</button>
              <button className="footer-link" onClick={() => navigate('practice')}>Practice</button>
              <button className="footer-link" onClick={() => navigate('about')}>About</button>
            </div>
          </div>
        </footer>
      </div>

      {showQuiz && <QuizMode darkMode={darkMode} onClose={() => setShowQuiz(false)} />}
    </div>
  );
}

export default App;