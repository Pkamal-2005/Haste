// Common English words pool — expanded with more variety
export const COMMON_WORDS = `the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase early course change help line city put close case force meet once water far night provide side seek leader power month name later turn fall ago point feel less student important word free moment area enough result something though today simple table study return view white mind talk law car money story job ground learn reach decide service rest send expect choose pass sit figure across body experience step pick teach lose include continue fight family report answer push offer prepare hope ride hour buy product sale event country age road piece quality manager glass week class sky test child mile stay write son love arrive force health drug bring stop past police send fight grow visit pull deep south north list break season center cover wall food trade ahead fly difficult board lay finger reflect drop east treat clear level mention heart door court paper officer fire young speech tax society magazine letter standard environment cause occur situation view section star couple garden yard exactly somebody policy table eat region tonight yourself notice surface director road kid trip skin rise watch hurt past able achieve action across adapt address advance agree allow almost alone already always answer appear apply approach assume attach attempt become believe benefit build careful carry chance claim clear climb close collect complete connect consider contact contain control correct cover create culture custom cycle daily danger design detail drive earn easy edge efficient effort element encourage engage equal establish event evolve exact expand experience explore express extend feature figure final flow focus follow force forward found frame function future gather given global grow guide handle happen heavy honor ideal impact improve input inside instead intent involve issue journey keep kind knowledge learn level limit listen local manage match matter measure middle mirror model modern modify moment monitor move natural notice object open option output outside pattern perform piece place plan practice prepare process project promote protect prove purpose quality quick reach reason relate release rely remain remove represent require research respond result review risk role route scale sense serve share simple skill solve source space speak spread stable start step store story strong study style support surface system talent target task theory thought treat trend trust truth turn understand user value various verify view wait wide work world accept actually advance allow analyze approach arrange attach available build call case catch change check choose class clear click close come commit compare complete connect control create data deal debug delete describe develop display done drive each else error event example fail feature fix form fresh function given guide happen help hold include input integrate keep layer learn leave less level limit list load local log long loop main manage match method monitor move normal offer only open option other output page parse place plan prepare process pull push query queue quick read real return review right run save scale send set show simple size solve split start step store string task test thread type update user validate view wait while write`
  .split(/\s+/)
  .filter(Boolean);

export const PUNCTUATION_CHARS = [",", ".", ".", ".", "!", "?", ";", ":"];

export const QUOTES = [
  "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle.",
  "Simplicity is the ultimate sophistication. Design is not just what it looks like and feels like. Design is how it works.",
  "We are what we repeatedly do. Excellence, then, is not an act, but a habit. The mind is everything.",
  "The best way to predict the future is to invent it. Innovation distinguishes between a leader and a follower.",
  "Stay hungry, stay foolish. Your time is limited, so don't waste it living someone else's life.",
  "Success is not final, failure is not fatal. It is the courage to continue that counts in the long run.",
  "It always seems impossible until it's done. The future belongs to those who believe in their dreams.",
  "Be the change that you wish to see in the world. Strive not to be a success, but rather to be of value.",
  "First, solve the problem. Then, write the code. Any fool can write code that a computer can understand.",
  "Programs must be written for people to read, and only incidentally for machines to execute.",
  "The art of programming is the art of organizing complexity. Clean code always looks like it was written by someone who cares.",
  "Talk is cheap. Show me the code. Make it work, make it right, make it fast.",
  "Every great developer you know got there by solving problems they were unqualified to solve until they did it.",
  "The most dangerous phrase in the language is: we have always done it this way.",
  "Code is like humor. When you have to explain it, it's bad.",
  "Premature optimization is the root of all evil. Make it work first, then make it better.",
  "An idea that is not dangerous is unworthy of being called an idea at all.",
  "The function of good software is to make the complex appear simple.",
  "Debugging is twice as hard as writing the code in the first place. Keep it simple.",
  "In theory, there is no difference between theory and practice. In practice, there is.",
];

// JavaScript / TypeScript snippets
const JS_SNIPPETS = [
  `const greet = (name) => {
  return \`Hello, \${name}!\`;
};
const user = { id: 1, name: "Ada" };
console.log(greet(user.name));`,

  `function fibonacci(n) {
  if (n < 2) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
console.log(fibonacci(10));`,

  `const nums = [1, 2, 3, 4, 5];
const doubled = nums.map((x) => x * 2);
const sum = doubled.reduce((a, b) => a + b, 0);
console.log(sum);`,

  `async function fetchUser(id) {
  const res = await fetch(\`/api/users/\${id}\`);
  if (!res.ok) throw new Error("Not found");
  return res.json();
}`,

  `class EventEmitter {
  constructor() {
    this.events = {};
  }
  on(event, fn) {
    (this.events[event] ??= []).push(fn);
  }
  emit(event, data) {
    this.events[event]?.forEach((fn) => fn(data));
  }
}`,

  `function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,

  `const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};`,

  `async function retry(fn, attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === attempts - 1) throw err;
    }
  }
}`,

  `const pipeline = (...fns) => (x) =>
  fns.reduce((v, f) => f(v), x);

const process = pipeline(
  (x) => x.trim(),
  (x) => x.toLowerCase(),
  (x) => x.replace(/\s+/g, "-")
);`,

  `function deepClone(obj) {
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(deepClone);
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, deepClone(v)])
  );
}`,
];

// Python snippets
const PY_SNIPPETS = [
  `def fibonacci(n):
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(fibonacci(10))`,

  `class Stack:
    def __init__(self):
        self.items = []

    def push(self, item):
        self.items.append(item)

    def pop(self):
        return self.items.pop()`,

  `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,

  `from functools import wraps

def retry(attempts=3):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            for i in range(attempts):
                try:
                    return fn(*args, **kwargs)
                except Exception:
                    if i == attempts - 1:
                        raise
        return wrapper
    return decorator`,

  `def flatten(lst):
    result = []
    for item in lst:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result`,

  `import asyncio

async def fetch_all(urls):
    async with aiohttp.ClientSession() as session:
        tasks = [fetch(session, url) for url in urls]
        return await asyncio.gather(*tasks)`,
];

// Rust snippets
const RUST_SNIPPETS = [
  `fn fibonacci(n: u64) -> u64 {
    match n {
        0 => 0,
        1 => 1,
        _ => fibonacci(n - 1) + fibonacci(n - 2),
    }
}`,

  `#[derive(Debug)]
struct Stack<T> {
    items: Vec<T>,
}

impl<T> Stack<T> {
    fn push(&mut self, item: T) {
        self.items.push(item);
    }
    fn pop(&mut self) -> Option<T> {
        self.items.pop()
    }
}`,

  `use std::collections::HashMap;

fn word_count(text: &str) -> HashMap<&str, usize> {
    let mut map = HashMap::new();
    for word in text.split_whitespace() {
        *map.entry(word).or_insert(0) += 1;
    }
    map
}`,

  `fn bubble_sort(arr: &mut Vec<i32>) {
    let n = arr.len();
    for i in 0..n {
        for j in 0..n - i - 1 {
            if arr[j] > arr[j + 1] {
                arr.swap(j, j + 1);
            }
        }
    }
}`,
];

// TypeScript / React snippets
const TS_SNIPPETS = [
  `interface User {
  id: number;
  name: string;
  email: string;
}

function getUser(id: number): Promise<User> {
  return fetch(\`/api/users/\${id}\`).then((r) => r.json());
}`,

  `type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function divide(a: number, b: number): Result<number> {
  if (b === 0) return { ok: false, error: new Error("Division by zero") };
  return { ok: true, value: a / b };
}`,

  `function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`,

  `const useLocalStorage = <T>(key: string, initial: T) => {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initial;
    } catch {
      return initial;
    }
  });
  const set = (v: T) => {
    setValue(v);
    localStorage.setItem(key, JSON.stringify(v));
  };
  return [value, set] as const;
};`,

  `async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  backoff = 300
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries === 0) throw err;
    await new Promise((r) => setTimeout(r, backoff));
    return withRetry(fn, retries - 1, backoff * 2);
  }
}`,
];

// CSS / HTML snippets
const CSS_SNIPPETS = [
  `.card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 0.75rem;
  background: hsl(0 0% 10%);
  border: 1px solid hsl(0 0% 18%);
  box-shadow: 0 4px 24px -8px rgba(0, 0, 0, 0.5);
}`,

  `@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-in {
  animation: fade-in 0.3s ease forwards;
}`,

  `:root {
  --color-bg: oklch(0.16 0.015 270);
  --color-fg: oklch(0.96 0.005 270);
  --color-primary: oklch(0.78 0.16 265);
  --radius: 0.75rem;
}`,
];

// SQL snippets
const SQL_SNIPPETS = [
  `SELECT u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.created_at > NOW() - INTERVAL '30 days'
GROUP BY u.id, u.name
ORDER BY orders DESC
LIMIT 10;`,

  `CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id INT NOT NULL REFERENCES users(id),
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`,

  `WITH ranked AS (
  SELECT *,
    ROW_NUMBER() OVER (
      PARTITION BY user_id ORDER BY score DESC
    ) AS rn
  FROM leaderboard
)
SELECT * FROM ranked WHERE rn = 1;`,
];

// All code snippet pools combined
export const CODE_SNIPPETS = [
  ...JS_SNIPPETS,
  ...PY_SNIPPETS,
  ...RUST_SNIPPETS,
  ...TS_SNIPPETS,
  ...CSS_SNIPPETS,
  ...SQL_SNIPPETS,
];

// Language label for display (optional future use)
export const CODE_LANGUAGES = {
  0: "javascript",
  1: "javascript",
  2: "javascript",
  3: "javascript",
  4: "javascript",
  5: "javascript",
  6: "javascript",
  7: "javascript",
  8: "javascript",
  9: "javascript",
  10: "python",
  11: "python",
  12: "python",
  13: "python",
  14: "python",
  15: "python",
  16: "rust",
  17: "rust",
  18: "rust",
  19: "rust",
  20: "typescript",
  21: "typescript",
  22: "typescript",
  23: "typescript",
  24: "typescript",
  25: "css",
  26: "css",
  27: "css",
  28: "sql",
  29: "sql",
  30: "sql",
};

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateWords(
  count: number,
  opts: { punctuation?: boolean; numbers?: boolean } = {},
): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let w = rand(COMMON_WORDS);
    if (opts.numbers && Math.random() < 0.15) {
      w = String(Math.floor(Math.random() * 9999));
    }
    if (opts.punctuation) {
      if (i === 0 || /[.!?]$/.test(out[out.length - 1] ?? "")) {
        w = w.charAt(0).toUpperCase() + w.slice(1);
      }
      if (Math.random() < 0.18) w = w + rand(PUNCTUATION_CHARS);
    }
    out.push(w);
  }
  return out.join(" ");
}

export function getQuote(): string {
  return rand(QUOTES);
}

export function getCode(): string {
  return rand(CODE_SNIPPETS);
}
