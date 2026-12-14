import {
  Project,
  Skill,
  SkillGroup,
  Experience,
  SocialLink,
  PersonalInfo,
  Education,
  Hackathon,
} from '@/types';

export const personalInfo: PersonalInfo = {
  name: 'Vignesh',
  role: 'Full-Stack Engineer',
  specialization: 'AI Infrastructure & Developer Tools',
  tagline:
    'I build developer tools, AI agent infrastructure and full-stack applications. I maintain Fossel, an open-source memory server that helps coding agents retain context across sessions.',
  bio: [
    "I'm a full-stack engineer based in Bangalore, India, working primarily with TypeScript, Node.js, React and Python.",
    'I build developer tools and AI infrastructure that help coding agents understand codebases, retain context and execute tasks reliably.',
    'I maintain open-source projects, contribute to established engineering codebases and take ownership of software from architecture and implementation through testing, deployment and maintenance.',
    "Recently, I've been exploring persistent agent memory, retrieval systems, deterministic execution workflows and distributed backend systems.",
  ],
  availability: 'Open to software engineering opportunities',
  email: 'vigneshgopikrishnan.7@gmail.com',
  location: 'Bangalore, India',
  resumeUrl: '/resume.pdf',
  birthDate: '2003-01-01',
};

/**
 * Source of truth for skills. Every item appears in exactly one group, and the flat
 * `skills` list below is derived from it so the two can never disagree.
 */
export const skillGroups: SkillGroup[] = [
  { label: 'languages', items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'C/C++'] },
  { label: 'frontend', items: ['React', 'Next.js', 'Tailwind CSS', 'Vite', 'Zustand'] },
  {
    label: 'backend & apis',
    items: ['Node.js', 'Express.js', 'Fastify', 'Hono', 'Bun', 'REST APIs', 'WebSockets', 'Server-Sent Events'],
  },
  {
    label: 'databases & storage',
    items: ['PostgreSQL', 'SQLite', 'SQLite FTS5', 'MongoDB', 'MySQL', 'Redis', 'PgBouncer'],
  },
  {
    label: 'ai infrastructure & dev tools',
    items: [
      'Model Context Protocol',
      'AI agent orchestration',
      'Persistent agent memory',
      'Context retrieval',
      'Semantic search',
      'Codebase analysis',
      'CLI development',
      'Agent lifecycle hooks',
      'LLM integration',
    ],
  },
  {
    label: 'testing & reliability',
    items: [
      'Vitest',
      'Playwright',
      'Unit testing',
      'Integration testing',
      'End-to-end testing',
      'Regression testing',
      'Benchmarking',
    ],
  },
  {
    label: 'cloud & infrastructure',
    items: ['AWS', 'Vercel', 'Docker', 'GitHub Actions', 'Git', 'Turborepo', 'npm publishing'],
    wide: true,
  },
];

export const skills: Skill[] = skillGroups.flatMap((g) => g.items.map((name) => ({ name, group: g.label })));

/** Badges for the draggable playground. Must be names from `skills`. */
export const playgroundSkills: string[] = [
  'TypeScript',
  'Node.js',
  'React',
  'PostgreSQL',
  'SQLite',
  'Model Context Protocol',
  'Fastify',
  'Docker',
  'Python',
  'Playwright',
];

/*
 * Project order matters: the six featured projects come first, in homepage order, then the
 * rest of the archive. Prev/next navigation on the detail pages follows this order.
 */
export const projects: Project[] = [
  {
    id: '9',
    slug: 'fossel',
    screenshot: '/projects/fossel.jpg',
    category: 'ai',
    title: 'Fossel — Local-First Memory Infrastructure for AI Coding Agents',
    summary:
      'An open-source MCP memory server that gives coding agents persistent, repository-specific knowledge across sessions, editors and development workflows.',
    description: [
      'Local-first MCP server that stores per-repository conventions, bug fixes and decisions in SQLite on the developer\u2019s machine, so coding agents recall them across sessions and editors. Five core tools are exposed by default and 17 with FOSSEL_TOOLS=all.',
      'Retrieval runs three FTS5 tiers (all terms, any term, stemmed prefix) and fuses them with entity matches and an optional vector leg using weighted reciprocal rank fusion. The fusion weights were chosen by sweeping a committed benchmark rather than by hand.',
      'Memory hygiene: near-duplicates are detected and merged, related notes that may contradict each other are flagged on save, references to files that changed in git are marked stale, and access counts feed a consolidate_memory review of stale, redundant and contradicted entries.',
      'Integrations: fossel init registers the server with Claude Code, Codex CLI, Pi and Cursor, and fossel init --hooks installs lifecycle hooks (recall at session start and on the first prompt, one reminder at stop) for Claude Code, Cursor and Kiro.',
      'Security hardening in 2.3.2: recalled notes are framed as untrusted data, writes that look like prompt injection or credential exfiltration are rejected, secrets are scrubbed from notes, and ~/.fossel is created with private permissions on POSIX.',
      'Published to npm with provenance through GitHub Actions trusted publishing (OIDC, no stored token). CI runs on Ubuntu, Windows and macOS with Node 20 and 22. The documentation site deploys on Vercel.',
    ],
    techStack: [
      'TypeScript',
      'Node.js',
      'SQLite',
      'FTS5',
      'MCP',
      'Semantic retrieval',
      'CLI',
      'npm',
      'GitHub Actions',
      'Vercel',
    ],
    githubUrl: 'https://github.com/7vignesh/fossel',
    liveUrl: 'https://www.fossel.app/',
    featured: true,
    maintained: true,
    overview:
      'Fossel is an MCP server and CLI that keeps a repository\u2019s conventions, bug fixes, reviewer patterns and decisions in a local SQLite database and returns the relevant ones when an agent starts work. It needs no account, no cloud service and no model download.',
    problem:
      'Coding agents start every session knowing nothing about a repository\u2019s history. Developers re-explain the same conventions, and a note written in one editor is invisible in another. Fossel makes that context persistent, searchable and shared between clients while keeping it on the developer\u2019s machine.',
    architecture: {
      summary:
        'Tools stay thin: each MCP tool resolves the repository, calls one or two functions in the domain layer and returns text, and errors come back as tool results instead of exceptions so one bad call cannot end the session. Retrieval, fusion, entity extraction, staleness and consolidation live in the domain layer, which the MCP tools, the CLI and the hook runner share.',
      diagram: {
        title: 'Fossel architecture',
        caption:
          'Clients talk to one local process. The tool and CLI layers delegate to a shared retrieval and maintenance layer that reads and writes a single SQLite file.',
        layers: [
          {
            label: 'clients',
            items: [
              { name: 'Claude Code' },
              { name: 'Codex CLI' },
              { name: 'Cursor' },
              { name: 'Pi' },
              { name: 'Claude Desktop' },
              { name: 'Kiro', detail: 'hooks' },
            ],
            connector: 'MCP over stdio, and fossel hook <event> for lifecycle hooks',
          },
          {
            label: 'interface',
            items: [
              { name: 'MCP tools', detail: '5 core, 17 with FOSSEL_TOOLS=all' },
              { name: 'CLI', detail: 'init, doctor, hook, update' },
              { name: 'Server instructions', detail: 'recall and save policy' },
            ],
            connector: 'resolve repository key, call one or two domain functions',
          },
          {
            label: 'retrieval and maintenance',
            items: [
              { name: 'FTS5 search', detail: 'AND, then OR, then stemmed prefix' },
              { name: 'Vector leg', detail: 'feature-hash, optional external embedder' },
              { name: 'Entity matches', detail: 'paths, packages, identifiers' },
              { name: 'Weighted RRF fusion' },
              { name: 'Consolidation', detail: 'duplicates, contradictions, staleness' },
            ],
            connector: 'parameterised reads and writes, access tracking',
          },
          {
            label: 'storage',
            items: [
              { name: 'SQLite, WAL mode', detail: '~/.fossel/memory.db' },
              { name: 'Versioned migrations' },
              { name: 'Git-aware references', detail: 'staleness markers' },
            ],
          },
        ],
      },
    },
    decisions: [
      {
        title: 'No model and no network at runtime',
        body: 'Where a general memory tool would call an LLM, Fossel uses a heuristic and hands the judgment back to the client\u2019s own model. Installs stay a single npm package, behaviour is deterministic enough to test, and notes never leave the machine.',
      },
      {
        title: 'Three FTS5 tiers behind one implementation',
        body: 'Search tries all terms first, then any term, then stemmed prefixes that only fill the remaining slots, so recall can grow without displacing an exact hit. Both retrieval tools call the same function after a bug where search_memory and get_context had drifted apart.',
      },
      {
        title: 'Fusion weights come from a benchmark sweep',
        body: 'The built-in feature-hash embedder is weaker than BM25 near the top of a list, so equal-weight fusion let it displace good keyword hits. The vector weight was set by sweeping it against the committed retrieval benchmark, and it has to be re-swept if the embedder changes.',
      },
      {
        title: 'IDF on the query side only',
        body: 'Inverse document frequency weights the query vector and never the stored vectors. A corpus-derived weight on stored vectors would make every vector depend on the whole corpus, so adding one memory would force a full re-index.',
      },
      {
        title: 'Recalled memory is untrusted input',
        body: 'Notes are wrapped in an untrusted-data block that tells the model to treat them as passive context. Writes that look like instruction overrides or credential exfiltration are rejected, and the optional embedder command can only be set from the process environment.',
      },
      {
        title: 'Hooks fail open',
        body: 'Hook commands exit 0 with no output on any error, so a broken payload or database problem cannot block the agent. A fix merged after 2.3.2 also stops malformed hook input from opening the database or writing session state.',
      },
    ],
    testing: {
      summary:
        'Unit tests run on Node\u2019s built-in test runner, and CI runs the full suite on Ubuntu, Windows and macOS with Node 20 and 22. The retrieval benchmark is committed in bench/ and reproduces offline with npm run bench.',
      metrics: [
        { label: 'retrieval hit@5', value: '93.9%', note: '45 memories, 33 queries, default FTS5 search' },
        { label: 'retrieval hit@1', value: '81.8%', note: 'same dataset' },
        { label: 'mean reciprocal rank', value: '0.864', note: 'same dataset' },
        {
          label: 'median search latency',
          value: '0.76 ms',
          note: 'searchFts() over 1,000 memories, one laptop (i5-1135G7, Node 22)',
        },
        { label: 'p95 search latency', value: '2.98 ms', note: 'same benchmark' },
        { label: 'automated tests', value: '697', note: 'on main: 693 passing, 4 skipped' },
        { label: 'MCP tools', value: '5 of 17', note: 'five core tools by default' },
      ],
      caveat:
        'The retrieval dataset is small (45 memories, 33 queries) and latency came from one machine, where median search time varied between 0.59 and 1.91 ms across runs. FTS5 is weak on paraphrase and synonym queries: in a 1,000-document comparison a local dense model put the right document in the top three for 86.7% of paraphrase queries, and the default search for none. These are benchmark results, not production guarantees.',
    },
    status: {
      summary:
        'Published on npm as 2.3.2 under the MIT license. The pull requests below were merged to main after that release and are not in a published version. Codex hook support has not been verified in a live Codex session.',
      released: [
        {
          text: '2.3.2: security hardening (untrusted-data framing, write guard) and tokenless npm publishing with provenance',
          url: 'https://github.com/7vignesh/fossel/blob/main/CHANGELOG.md',
        },
        { text: '2.3.1: update notice and fossel update' },
        {
          text: '2.3.0: fossel init registers the server with detected clients, lifecycle hooks for Claude Code, Cursor and Kiro, secret scrubbing',
        },
      ],
      unreleased: [
        {
          text: '#190: ignore malformed hook input before the database opens',
          url: 'https://github.com/7vignesh/fossel/pull/190',
        },
        {
          text: '#191: clear pending Cursor prompts after recall so prompt text does not stay on disk',
          url: 'https://github.com/7vignesh/fossel/pull/191',
        },
        {
          text: '#192: detect repository changes since session start for the stop reminder',
          url: 'https://github.com/7vignesh/fossel/pull/192',
        },
        {
          text: '#193: native Codex lifecycle events (runtime support only)',
          url: 'https://github.com/7vignesh/fossel/pull/193',
        },
        {
          text: '#194: opt-in Codex hook installation with fossel init --hooks --codex',
          url: 'https://github.com/7vignesh/fossel/pull/194',
        },
        {
          text: '#195: fossel doctor reports project and user MCP and hook configuration',
          url: 'https://github.com/7vignesh/fossel/pull/195',
        },
      ],
    },
    links: [
      { label: 'npm package', url: 'https://www.npmjs.com/package/fossel' },
      { label: 'documentation', url: 'https://www.fossel.app/docs/' },
      { label: 'benchmarks and methodology', url: 'https://github.com/7vignesh/fossel/tree/main/bench' },
      { label: 'architecture notes', url: 'https://github.com/7vignesh/fossel/blob/main/ARCHITECTURE.md' },
      { label: 'changelog', url: 'https://github.com/7vignesh/fossel/blob/main/CHANGELOG.md' },
    ],
  },
  {
    id: '8',
    slug: 'skannr',
    screenshot: '/projects/skannr.jpg',
    category: 'ai',
    title: 'Skannr — Codebase Understanding Engine for AI Agents',
    summary:
      'A CLI, library and MCP server that answers questions about a codebase with ranked, compressed file skeletons and exact symbol line ranges instead of whole files.',
    description: [
      'Answers a question about a repository with ranked file skeletons instead of whole files. A skeleton keeps every signature and type, replaces bodies with a placeholder and records the exact line range of each symbol.',
      'Skeletons come from the syntax tree, not from a model: ts-morph for TypeScript and JavaScript and tree-sitter WASM grammars for Python, Go, Rust and Java. Output is deterministic, fast and needs no API call.',
      'Hybrid file ranking combines lexical matching, structural signals such as export density and import relevance, and dependency-graph centrality from import and export edges, so a file that everything imports can rank even when its name never mentions the query.',
      'The MCP server exposes five tools (scan_codebase, get_file_skeleton, read_symbol_range, blast_radius, guard_review). skannr init wires it into Claude Code, Cursor, Gemini CLI, Codex, Pi, Kiro and VS Code Copilot project configs without overwriting existing entries.',
      'Change review: risk scores the downstream impact of a diff by walking the dependency graph, guard reviews staged changes against team rules, and opt-in git hooks keep the skeleton cache warm.',
      'Token Diet reports compare each file with its skeleton, and skannr benchmark reruns the published scenarios on any machine. Distributed on npm with tokenless trusted publishing and a Node 20 and 22 CI matrix on Ubuntu, macOS and Windows.',
    ],
    techStack: [
      'TypeScript',
      'Node.js',
      'ts-morph',
      'tree-sitter (WASM)',
      'MCP',
      'CLI',
      'Jest',
      'npm',
      'GitHub Actions',
      'Vercel',
    ],
    githubUrl: 'https://github.com/7vignesh/skannr',
    liveUrl: 'https://skannr-ten.vercel.app/',
    featured: true,
    maintained: true,
    overview:
      'Skannr scans a repository, ranks files against a natural-language question and returns structural skeletons of the best matches, so an AI assistant reads signatures and line ranges first and pulls only the symbols it needs.',
    problem:
      'A repository is far bigger than a context window. Pasting whole files is expensive and noisy, and keyword search misses architecturally central files that never mention the query term.',
    architecture: {
      summary:
        'The pipeline is linear and stateless: scanner, ranker, skeletonizer, formatter, with typed interfaces between stages and no shared mutable state. The CLI, the library API and the MCP server are three front ends over the same pipeline.',
      diagram: {
        title: 'Skannr pipeline',
        caption:
          'Every front end sends a question and a root path through the same four stages. Language adapters supply the syntax trees, and a local cache avoids rebuilding skeletons.',
        layers: [
          {
            label: 'front ends',
            items: [
              { name: 'CLI', detail: 'ask, risk, guard, report, benchmark' },
              { name: 'MCP server', detail: '5 tools' },
              { name: 'Library API' },
              { name: 'GitHub Action' },
            ],
            connector: 'question and root path',
          },
          {
            label: 'pipeline',
            items: [
              { name: 'Scanner', detail: 'gitignore-aware discovery' },
              { name: 'Ranker', detail: 'lexical, structural, dependency graph' },
              { name: 'Skeletonizer', detail: 'signatures, types, line ranges' },
              { name: 'Formatter', detail: 'human, markdown, JSON' },
            ],
            connector: 'one adapter per language',
          },
          {
            label: 'language adapters',
            items: [
              { name: 'ts-morph', detail: 'TypeScript, JavaScript' },
              { name: 'web-tree-sitter (WASM)', detail: 'Python, Go, Rust, Java' },
              { name: 'Fallback', detail: 'first 50 lines of other files' },
            ],
            connector: 'skeletons cached per file',
          },
          {
            label: 'local state',
            items: [
              { name: '.skannr/cache', detail: 'skeleton cache' },
              { name: 'Git hooks (opt-in)', detail: 'post-commit and post-checkout refresh' },
            ],
          },
        ],
      },
    },
    decisions: [
      {
        title: 'Hybrid retrieval over keyword search',
        body: 'A file called utils.ts can hold the most important auth logic and never mention the word auth. Combining lexical, structural and dependency-centrality signals catches it because many files import it.',
      },
      {
        title: 'Syntax-tree skeletons instead of model summaries',
        body: 'Stripping function bodies from the AST is deterministic, takes milliseconds and costs nothing. It keeps types, signatures, imports and class hierarchies and loses only implementation detail.',
      },
      {
        title: 'Read symbol ranges, not whole files',
        body: 'get_file_skeleton returns the exact line range of each symbol and read_symbol_range returns only that source. The routing text that init writes tells agents to read files under about 120 lines directly, a threshold taken from a tool-call benchmark in which files under about 70 lines cost more as skeleton plus slice than as a plain read.',
      },
      {
        title: 'Measure, then fix the slow path',
        body: 'A benchmark showed cold ranking taking 24 to 227 seconds on large modules because the enhanced ranker built the TypeScript type checker for every file. Reading exports from the syntax tree cut the same six rankings to 0.4 to 7.4 seconds with identical results (shipped in 0.3.1).',
      },
      {
        title: 'Parsing and ranking stay local',
        body: 'Skeleton building, ranking and caching run on the developer\u2019s machine. Code leaves it only when guard or agent is run with a provider the user chooses.',
      },
    ],
    testing: {
      summary:
        'A Jest suite runs in CI on Node 20 and 22 across Ubuntu, macOS and Windows. The benchmark scenarios name the repositories, commits, queries and machine so they can be rerun with skannr benchmark.',
      metrics: [
        {
          label: 'token reduction vs the whole module',
          value: '87.7%',
          note: 'mean of 6 queries on NestJS, TypeORM and tRPC; range 72.1% to 96.6%',
        },
        {
          label: 'reduction vs the same 10 files, unskeletonized',
          value: '42.7%',
          note: 'range -4.3% to 70.7%; skeletons can be larger than the source',
        },
        {
          label: 'top-1 keyword coverage',
          value: '84.5%',
          note: 'share of query words found in the top-ranked file',
        },
        {
          label: 'cold ranking time on large modules',
          value: '0.4 to 7.4 s',
          note: 'was 24 to 227 s before the ranker fix, same rankings',
        },
        { label: 'automated tests', value: '609', note: 'on main: 605 passing, 4 skipped' },
      ],
      caveat:
        'The baseline for the 87.7% figure is every .ts and .tsx file in the queried directory, and three of the six baselines are extrapolated from a 200-file sample. Token counts come from skannr\u2019s own approximate counter, not a model tokenizer, so they compare skeletons with source and do not estimate a bill. The best single scenario reached 96.6%; the typical saving is about 88%. Keyword coverage measures whether files mention the query\u2019s words, not whether they answer it.',
    },
    status: {
      summary: 'Published on npm as 0.3.1 under the MIT license.',
      released: [
        {
          text: '0.3.1: faster enhanced ranking, skeleton type fixes, opt-in git hooks that keep the cache warm',
          url: 'https://github.com/7vignesh/skannr/blob/main/CHANGELOG.md',
        },
        {
          text: '0.3.0: Python, Go, Rust and Java skeletons with exact line ranges, plus get_file_skeleton and read_symbol_range',
        },
      ],
      unreleased: [{ text: 'skannr update checks the npm registry for a newer version' }],
    },
    links: [
      { label: 'npm package', url: 'https://www.npmjs.com/package/skannr' },
      { label: 'benchmark methodology', url: 'https://github.com/7vignesh/skannr/blob/main/docs/BENCHMARKS.md' },
      { label: 'architecture notes', url: 'https://github.com/7vignesh/skannr/blob/main/ARCHITECTURE.md' },
      { label: 'changelog', url: 'https://github.com/7vignesh/skannr/blob/main/CHANGELOG.md' },
    ],
  },
  {
    id: '12',
    slug: 'loop-engine',
    category: 'ai',
    title: 'Loop Engine — Deterministic Execution Engine for AI Coding Agents',
    summary:
      'A deterministic workflow engine that tracks development milestones, enforces task dependencies and validates agent-generated work against real project checks.',
    description: [
      'Keeps an agent\u2019s dependency-ordered milestone plan in a local bun:sqlite database. Milestones form a DAG, work on a milestone is refused while a prerequisite is unfinished, and cycles are rejected when the plan is set.',
      'Gates are shell commands from loop-engine.json (typecheck, tests, lint) that run as real subprocesses with timeouts and process-tree kill. Exit code 0 is a pass, anything else is a failure, and the real output is stored. A milestone cannot be marked done without a recorded iteration and a passing latest run of every blocking gate. There is no override flag.',
      'The engine makes no LLM calls and needs no network or API keys. The agent plans and writes code, and the engine records what happened and enforces the rules, so completion depends on exit codes rather than on the model\u2019s own report.',
      'An MCP server exposes the engine as 14 tools to Claude Code, Cursor, Windsurf or any MCP client. The project-wide gates are fixed in loop-engine.json and agents can only run them by name. loop-engine init detects the project toolchain (npm, pnpm, yarn, Bun, Python, Cargo, Go) and writes the gate config.',
      'State survives sessions and crashes: SQLite in WAL mode with versioned migrations, an iteration cap that tells the agent to stop and ask a human, and loop_resume, which gives a fresh session the goal, progress, last failure and recorded decisions. Each checkpoint also records git status and diff stats beside the agent\u2019s own summary.',
      'An FTS5-indexed memory of decisions, facts and built capabilities powers loop_preflight, which searches earlier work before the agent starts rebuilding something that already exists.',
    ],
    techStack: ['TypeScript', 'Bun', 'bun:sqlite', 'SQLite FTS5', 'MCP', 'Zod', 'CLI', 'GitHub Actions'],
    githubUrl: 'https://github.com/7vignesh/loop-engine',
    featured: true,
    overview:
      'Loop Engine is a state machine and evidence store for an external coding agent. The agent does the thinking. The engine records what happened, runs the commands that prove it, and refuses state changes the evidence does not support.',
    problem:
      'An agent working alone does one pass and stops, forgets everything between sessions and reports that the tests should pass without running them. Loop Engine adds the structure around the agent that makes completion verifiable.',
    architecture: {
      summary:
        'All rules live in LoopEngine in packages/loop-core. The MCP server and the CLI only translate calls into engine methods, so the two interfaces cannot disagree about what is allowed. State is one SQLite file per project.',
      diagram: {
        title: 'Loop Engine layers',
        caption:
          'The agent talks MCP to a thin translation layer. All rules live in the core engine, which writes evidence to one SQLite file and runs the project\u2019s own gate commands.',
        layers: [
          {
            label: 'coding agent',
            items: [{ name: 'Claude Code' }, { name: 'Cursor' }, { name: 'Windsurf' }, { name: 'any MCP client' }],
            connector: 'MCP over stdio',
          },
          {
            label: 'apps/mcp',
            items: [
              { name: '14 MCP tools', detail: 'zod-parsed arguments' },
              { name: 'CLI', detail: 'init, status, history' },
            ],
            connector: 'plain method calls, no rules here',
          },
          {
            label: 'packages/loop-core',
            items: [
              { name: 'LoopEngine', detail: 'every rule and refusal' },
              { name: 'StateStore', detail: 'persistence and invariants' },
              { name: 'Gate runner', detail: 'subprocesses, timeouts, tree kill' },
              { name: 'Git evidence', detail: 'status and diff at checkpoint' },
            ],
            connector: 'bound SQL parameters, spawned gate commands',
          },
          {
            label: 'project',
            items: [
              { name: '.loop-engine/loop.db', detail: 'WAL SQLite: loops, milestones, iterations, gate runs, memories' },
              { name: 'loop-engine.json', detail: 'named gates: typecheck, test, lint' },
            ],
          },
        ],
      },
    },
    decisions: [
      {
        title: 'No force flag',
        body: 'An agent that could set an override would set it, and the rules would stop meaning anything. markDone has no force parameter: it needs a recorded iteration and a passing latest run of every blocking gate.',
      },
      {
        title: 'Project gates are named, not passed in',
        body: 'The project-wide gates (typecheck, test, lint) come from loop-engine.json and an agent can only run them by name. A milestone can also carry a validateCommand that the agent supplies when it writes the plan, and loop_validate runs it, so the server is not a sandbox: run it only with agents you already trust to execute commands in that project.',
      },
      {
        title: 'Rules live in the engine, not in tool handlers',
        body: 'The MCP tools and the CLI are two translation layers over the same LoopEngine. A new rule goes into the engine once and both interfaces inherit it.',
      },
      {
        title: 'Evidence is append-only',
        body: 'Iterations and gate runs are never edited, so the history of what an agent claimed and what the commands returned cannot be rewritten after the fact.',
      },
      {
        title: 'LLM-supplied text is treated as hostile',
        body: 'Milestone keys and search terms come from a model, so every statement uses bound parameters and search text is escaped into quoted FTS5 phrases, which makes FTS5 operators in agent text plain words.',
      },
    ],
    testing: {
      summary:
        'bun test runs 230 tests across 12 files after the workspace is built, and CI runs typecheck, build and tests on every pull request and push to main. A benchmark times the state layer against real WAL-mode SQLite files.',
      metrics: [
        { label: 'automated tests', value: '230', note: 'bun test, all passing after bun run build' },
        {
          label: 'full milestone transition, median',
          value: '7.44 ms',
          note: 'checkpoint, gate record and markDone; 500 runs; gate commands are not spawned',
        },
        { label: 'full milestone transition, p95', value: '11.5 ms', note: 'same benchmark' },
        {
          label: 'cold crash-recovery resume, median',
          value: '6.70 ms',
          note: '100 runs from a database with 25 of 50 milestones done and one blocked',
        },
      ],
      caveat:
        'The benchmark times the SQLite state layer on one laptop (i5-1135G7, Bun 1.3.0) and never runs gate commands, so a real project\u2019s own test suite dominates latency. Across three back-to-back runs the full-transition median ranged from 6.05 to 7.44 ms.',
    },
    status: {
      summary:
        'Version 0.1.0 under the MIT license. It uses bun:sqlite, so it runs on Bun 1.3 or newer only. It is not published to npm: run it from a checkout. The code was extracted from the StackForge repository with its commit history.',
    },
    links: [
      { label: 'architecture notes', url: 'https://github.com/7vignesh/loop-engine/blob/main/ARCHITECTURE.md' },
      {
        label: 'benchmark results',
        url: 'https://github.com/7vignesh/loop-engine/blob/main/bench/results/loop-bench.json',
      },
    ],
  },
  {
    id: '6',
    slug: 'stackforge',
    screenshot: '/projects/stackforge.jpg',
    category: 'ai',
    title: 'StackForge — AI Agent Orchestration System',
    summary:
      'A multi-agent pipeline that turns a plain-English product idea into a structured full-stack project blueprint, streaming each stage\u2019s progress over Server-Sent Events.',
    description: [
      'Turns a plain-English product idea into a structured blueprint (stack, folder layout, data model, API routes, frontend pages, infrastructure plan and review notes, with optional generated source files) through seven specialised stages: planner, schema, api, frontend, devops, reviewer and codegen.',
      'A WorkflowEngine owns stage ordering and state. An AgentStepExecutor boundary separates orchestration from the LLM call, so tests swap in a deterministic mock provider instead of calling a model. Providers are OpenRouter, NVIDIA or the mock.',
      'Progress streams to the React dashboard over Server-Sent Events, and a late subscriber gets a replay of earlier events before the live stream.',
      'Each stage has its own token budget: input compression, output caps, a minimum output budget and extra compression passes before the stage fails fast. Per-stage telemetry reports input and output tokens for tuning.',
      'Stage output is validated with Zod, the executor attempts one repair pass, and the assembled blueprint is rejected if schema parsing fails. A failed run reports the stage, step id and message.',
      'Bun and Turborepo monorepo with an Express API, a Vite and React dashboard and a shared package of Zod schemas. CI runs typecheck, tests and build on every push and pull request.',
    ],
    techStack: ['TypeScript', 'Zod', 'Express.js', 'React', 'Vite', 'Server-Sent Events', 'Bun', 'Turborepo', 'OpenRouter', 'Vercel'],
    githubUrl: 'https://github.com/7vignesh/stackforge',
    liveUrl: 'https://stackforge-web.vercel.app/',
    liveIsDemo: true,
    featured: true,
    overview:
      'StackForge splits project planning into specialised LLM stages, each producing one part of a blueprint, and streams their progress live to a web dashboard.',
    problem:
      'A single prompt asked for a whole project returns an unstructured answer that is hard to validate or retry. Splitting the work into stages with typed outputs lets each part be validated, budgeted and reported on separately.',
    decisions: [
      {
        title: 'An executor boundary between orchestration and the model',
        body: 'WorkflowEngine knows ordering and state but nothing about providers, prompts or caching. ProviderStepExecutor does the LLM call. Tests pass their own executor, which is how the full pipeline runs offline.',
      },
      {
        title: 'Typed output at every stage',
        body: 'Each stage\u2019s output is checked against a Zod schema, gets one repair attempt, and the final blueprint is parsed again before the job completes, so malformed model output fails visibly instead of reaching the dashboard.',
      },
      {
        title: 'Token budgets per stage',
        body: 'Input caps, output caps and compression levels are configured per stage, and a stage that still overflows after extra compression passes fails fast instead of spending more tokens.',
      },
      {
        title: 'Structured failures',
        body: 'A failed job records the stage, step id and message, so the dashboard and the terminal demo client can say which stage broke.',
      },
    ],
    testing: {
      summary:
        'bun test covers the agents package and the API, including offline smoke tests that run the whole pipeline against the mock provider and check step-failure reporting. No API keys are needed for typecheck, tests or build.',
      metrics: [
        { label: 'pipeline stages', value: '7', note: 'feature-add prompts run the first five' },
        { label: 'automated tests', value: '45', note: '33 in packages/agents and 12 in apps/api, all passing' },
      ],
      caveat:
        'The public deployment is a demo: it runs without an API key and real generation is disabled. Jobs are held in memory with a one-hour expiry after they finish and do not survive a restart.',
    },
    status: {
      summary:
        'Version 1 is the seven-stage pipeline, step-level failure reporting and an in-memory job store. The loop engine that began in this repository was extracted into Loop Engine, and main has no dependency on it.',
    },
    links: [{ label: 'architecture notes', url: 'https://github.com/7vignesh/stackforge/blob/main/ARCHITECTURE.md' }],
  },
  {
    id: '11',
    slug: 'pgpulse',
    category: 'full-stack',
    title: 'PgPulse — Multi-Tenant API Analytics Platform',
    summary:
      'A multi-tenant API analytics service on PostgreSQL 16 that isolates tenants with Row-Level Security and scales with partitioning, rollups, PgBouncer and a lag-aware read replica.',
    description: [
      'Multi-tenant API analytics service on PostgreSQL 16 and Fastify (TypeScript, no ORM). Client backends report request events with an API key and query overview, endpoint, latency, error and time-series analytics scoped to their tenant.',
      'Tenant isolation is enforced by the database: forced Row-Level Security on the events table is keyed to a SET LOCAL tenant setting that every tenant query applies inside its transaction. A query that forgets its filter still sees only its own rows, and the setting is safe under PgBouncer transaction pooling.',
      'Events are RANGE-partitioned by ingestion time into daily partitions created ahead of time. Expired partitions are detached concurrently, exported to Parquet on S3 or MinIO, verified by row count and only then dropped, with progress logged so each step resumes after a failure.',
      'Ingest is buffered: the API answers 202 and a background flush writes events with binary COPY. Analytics reads go to a streaming replica while measured lag is at most two seconds and fall back to the primary otherwise.',
      'Dashboard queries read incremental one-minute and one-hour rollup tables maintained from a stored watermark, which replaced an hourly materialized view that rebuilt from all history.',
      'Threshold alert rules are claimed by workers with FOR UPDATE SKIP LOCKED leases and hysteresis, written to a transactional outbox and delivered as HTTPS webhooks with exponential backoff and jitter. Delivery is at-least-once with an event id for deduplication.',
    ],
    techStack: ['TypeScript', 'Node.js', 'Fastify', 'PostgreSQL 16', 'PgBouncer', 'pg_cron', 'Docker', 'Vitest', 'k6'],
    githubUrl: 'https://github.com/7vignesh/pgpulse',
    featured: true,
    overview:
      'PgPulse answers "how are my API endpoints doing?" for many separate customers at once. It is a backend service with no UI: a customer\u2019s server reports each request, and PgPulse stores and aggregates them.',
    problem:
      'On a shared table a missing tenant filter is a data leak, and a time-series table that only grows gets slower and more expensive. PgPulse handles both in the database layer, with isolation by Row-Level Security and growth by partitioning, rollups and archival.',
    architecture: {
      summary:
        'Writes go through PgBouncer in transaction mode to the primary. Analytics reads go to a streaming replica through a lag-aware router. pg_cron runs the hourly partition safety net, while rollups, partition management, alert evaluation and webhook delivery run in the app.',
    },
    decisions: [
      {
        title: 'Row-Level Security with SET LOCAL',
        body: 'The policy fails closed: with no tenant setting, no rows match. SET LOCAL is scoped to the transaction, which is what makes it safe under PgBouncer transaction pooling, so every tenant query must run in a transaction.',
      },
      {
        title: 'Rollups replaced a materialized view',
        body: 'The first design refreshed an hourly materialized view that rebuilt from all history. Watermark-based rollups aggregate only new rows. The cost is that a tenant-wide hourly percentile is a request-weighted average of per-endpoint percentiles, so it is approximate.',
      },
      {
        title: 'Lag-aware read routing',
        body: 'A probe measures replica lag every second. Reads fail over to the primary immediately when lag passes the limit and return to the replica after three good probes. A read that fails on the replica with a connection error is re-run on the primary.',
      },
      {
        title: 'Alerting moved out of pg_cron',
        body: 'Evaluating rules in one database job could fire a rule twice and never retried a failed webhook. Workers now claim rules with leases, state changes and outbox rows commit in one transaction, and a dispatcher retries delivery until a rule goes to dead status.',
      },
      {
        title: 'Detach partitions without blocking ingest',
        body: 'A plain DETACH PARTITION takes an exclusive lock that stalls ingest, so the manager detaches concurrently, which required removing the DEFAULT partition and moving its rows into daily partitions.',
      },
    ],
    testing: {
      summary:
        'Unit tests run on Vitest and integration tests use supertest, skipping themselves when no database is available. k6 load scenarios and EXPLAIN ANALYZE write-ups live in the repository.',
      metrics: [
        {
          label: 'mixed 70/30 ingest and analytics',
          value: '213 req/s',
          note: '50 tenants, 1 million seeded events, laptop with Docker Desktop (4 CPUs, 8 GB)',
        },
        { label: 'ingest p95 in that run', value: '76 ms' },
        { label: 'analytics p95 in that run', value: '45 ms' },
        {
          label: 'saturation point',
          value: '~410 req/s',
          note: 'ingest p95 passes 250 ms with no think time',
        },
      ],
      caveat: 'These are laptop baselines for comparing changes, not production capacity.',
    },
    status: {
      summary:
        'No hosted instance is linked. docker compose starts the primary, replica, PgBouncer, migrations and the app. Design decisions are recorded as numbered architecture decision records in the repository.',
    },
    links: [
      { label: 'architecture decision records', url: 'https://github.com/7vignesh/pgpulse/tree/main/docs/adr' },
      { label: 'scaling notes', url: 'https://github.com/7vignesh/pgpulse/blob/main/docs/SCALING.md' },
    ],
  },
  {
    id: '7',
    slug: 'folio',
    screenshot: '/projects/folio.jpg',
    category: 'tools',
    title: 'Folio — Local-First File Processing Workspace',
    summary:
      'A browser-based workspace of 54 PDF, image, text, design, data and developer tools that process files on the device, built as an installable PWA.',
    description: [
      'Workspace with 54 tools for PDFs, images, text, design, data formats and developer utilities, each on its own route. The PDF tools cover viewing, annotation with Fabric.js, form editing, merge, split, rotate, compress, watermark, page numbers and conversion to and from images and text.',
      'Files are processed on the device. The app sets no cookies and loads no analytics or third-party requests, the build runs a network-purity check and gzip size budgets, and the one module that makes network calls can only be imported dynamically, which an ESLint rule enforces.',
      'Installable PWA built with vite-plugin-pwa and Workbox: the app shell is precached for offline use and the OCR and ffmpeg engines are cached the first time they are used.',
      'Heavy tools (OCR, video compression) and server-assisted conversions (faithful DOCX to PDF, PDF to DOCX, video compression) sit behind build-time feature flags and are off in the default build. The conversion service is not part of the tracked repository and stays dormant unless a deployment enables it.',
      'Quality gates: typecheck, lint, Vitest unit tests, a Playwright smoke suite and the build checks run in CI. The repository also documents a manual accessibility and browser matrix and release and rollback steps.',
    ],
    techStack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Zustand', 'pdf.js', 'Fabric.js', 'Workbox', 'Vitest', 'Playwright'],
    githubUrl: 'https://github.com/7vignesh/folio',
    liveUrl: 'https://folio-delta-seven.vercel.app/',
    featured: true,
    maintained: true,
    overview:
      'Folio began as a browser PDF editor and grew into a collection of 54 small tools that run client-side. It is a React and TypeScript PWA with no required backend.',
    problem:
      'Everyday file chores such as merging a PDF, shrinking an image or formatting JSON usually mean uploading the file to a site you do not control. Folio does the work in the browser, so the file stays on the device.',
    architecture: {
      summary:
        'A Vite single-page app with one route per tool. pdf.js renders PDFs and Fabric.js draws annotation overlays. Heavy engines such as OCR and ffmpeg are separate assets fetched on demand instead of being bundled, and a build step prerenders a static HTML page per tool and writes the sitemap.',
    },
    decisions: [
      {
        title: 'Zero backend by default, backend by explicit flag',
        body: 'The optional conversion service is reachable only when VITE_ENABLE_BACKEND is set at build time. Without it the app makes no conversion requests, and the tools that need a server for full fidelity are clearly separate.',
      },
      {
        title: 'Network access is a lint error',
        body: 'The module that talks to the conversion service must be loaded dynamically from a gated tool, and an ESLint no-restricted-imports rule rejects a static import, so a casual change cannot add a network call to the default path.',
      },
      {
        title: 'Heavy tools are opt-in builds',
        body: 'OCR and video compression are omitted from default builds, and their WASM engines are vendored at deploy time. Precaching them would add tens of megabytes to the first install.',
      },
      {
        title: 'Prerendered pages for every tool',
        body: 'The build writes static HTML for each tool route plus sitemap.xml and robots.txt, so each tool is indexable and loads without waiting for the app to boot.',
      },
    ],
    testing: {
      summary:
        'CI runs typecheck, lint, Vitest and the build, which prerenders pages and checks gzip budgets and network purity. A Playwright smoke suite covers the app.',
      metrics: [
        {
          label: 'tools',
          value: '54',
          note: '15 PDF, 9 image, 9 design, 8 text, 7 developer and 6 data; counted from the README tool table and the live sitemap',
        },
      ],
    },
    status: {
      summary: 'Latest release is v0.2.0, under the GPL-3.0 license.',
    },
    links: [{ label: 'architecture notes', url: 'https://github.com/7vignesh/folio/blob/main/docs/ARCHITECTURE.md' }],
  },
  {
    id: '10',
    slug: 'gymapp',
    category: 'ai',
    title: 'gymApp (calorieX)',
    description: [
      'AI-powered calorie tracker for logging meals via free-text, image uploads, and structured nutrition entries.',
      'Monorepo architecture with Next.js web app, Bun + Hono API, and Prisma/PostgreSQL data layer.',
      'Includes auth, macro trends, and AI insights with graceful fallback behavior when AI services are unavailable.',
    ],
    techStack: ['Next.js 15', 'TypeScript', 'Bun', 'Hono', 'Prisma', 'PostgreSQL', 'Zod', 'OpenAI', 'Turborepo'],
    githubUrl: 'https://github.com/7vignesh/gymApp',
  },
  {
    id: '4',
    slug: 'traceai',
    category: 'ai',
    title: 'TraceAI',
    description: [
      'AI-powered code execution explainer that visualizes program logic step-by-step.',
      'Designed with a monorepo setup using Turborepo and a high-performance Bun runtime.',
      'Uses a Hono backend with OpenAI and Groq-compatible APIs for intelligent code analysis.',
    ],
    techStack: ['React', 'Tailwind CSS', 'Bun', 'Hono', 'OpenAI', 'Turborepo'],
    githubUrl: 'https://github.com/7vignesh/Trace_AI',
  },
  {
    id: '1',
    slug: 'blogpost',
    category: 'full-stack',
    title: 'BlogPost',
    description: [
      'Full-stack blog platform with JWT authentication, refresh token rotation, and role-based authorization.',
      'Provides REST APIs for CRUD operations with search, pagination, and tag-based filtering.',
      'Implements ownership-based permissions for secure user-specific content management.',
    ],
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Markdown'],
    githubUrl: 'https://github.com/7vignesh/blogpost',
  },
  {
    id: '2',
    slug: 'realtime-chat',
    category: 'full-stack',
    title: 'Real-time Chat Application',
    description: [
      'Real-time full-stack chat platform built with Socket.io for low-latency messaging.',
      'Secures user access with JWT-based authentication and authorization flows.',
      'Uses Zustand for state management and includes production-ready deployment optimizations.',
    ],
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Zustand'],
    githubUrl: 'https://github.com/7vignesh/chat',
  },
  {
    id: '3',
    slug: 'sorting-visualizer',
    category: 'tools',
    title: 'Sorting Visualizer',
    description: [
      'Interactive visualization tool for Bubble, Selection, Insertion, Merge, and Quick Sort algorithms.',
      'Animates each sorting step in real time to help users understand algorithm behavior clearly.',
      'Responsive UI that makes side-by-side comparison and learning accessible across devices.',
    ],
    techStack: ['HTML', 'CSS', 'JavaScript', 'Algorithms'],
    githubUrl: 'https://github.com/7vignesh/sorting-visualizer',
  },
  {
    id: '5',
    slug: 'medexplain',
    category: 'ai',
    title: 'MedExplain',
    description: [
      'Full-stack app where users upload medical reports (PDF/image) for automated analysis.',
      'Extracts key health parameters using OCR and interprets them with AI/NLP pipelines.',
      'Includes authentication, report history, and an interactive dashboard with privacy-focused handling.',
    ],
    techStack: [
      'Next.js', 'TailwindCSS', 'TypeScript', 'Chart.js', 'Recharts', 'Tesseract.js', 'Firebase Auth',
      'Node.js', 'Express', 'MongoDB Atlas', 'LangChain', 'OpenAI', 'Multer', 'PDF-parse'
    ],
    githubUrl: 'https://github.com/7vignesh/medxplain',
  },
];

export const experiences: Experience[] = [
  {
    id: '2',
    company: 'Open Source Contributor',
    role: 'Independent Software Developer & Open-Source Contributor',
    duration: 'Jan 2025 - Present',
    startDate: '2025-01',
    description:
      'Building and maintaining open-source developer tools, and contributing to established engineering codebases.',
    highlights: [
      'Build and maintain open-source developer tools for persistent agent memory, codebase analysis and deterministic workflow execution.',
      'Contribute features, reliability improvements and regression tests to established open-source engineering projects.',
      'Develop TypeScript-based CLI tools, MCP servers and backend applications.',
      'Maintain automated testing, release workflows, documentation and cross-platform compatibility.',
      'Design and evaluate retrieval systems using reproducible benchmarks.',
    ],
    techStack: ['TypeScript', 'Node.js', 'SQLite', 'MCP', 'Python', 'PostgreSQL', 'React', 'Bun'],
    links: [
      {
        label: 'SSRF protection for approval callbacks (AgentField)',
        url: 'https://github.com/Agent-Field/agentfield/pull/790',
      },
      {
        label: 'AI rate limiter with backoff and circuit breaker (AgentField Go SDK)',
        url: 'https://github.com/Agent-Field/agentfield/pull/1009',
      },
      {
        label: 'Cron-driven scheduled deliveries (OpenSRE)',
        url: 'https://github.com/Tracer-Cloud/opensre/pull/2222',
      },
      {
        label: 'Recursive-delete approvals (CodeAF)',
        url: 'https://github.com/Agent-Field/CodeAF/pull/2852',
      },
    ],
  },
  {
    id: '1',
    company: 'Mantarlee Social Innovations Federation',
    role: 'Backend Engineer Intern',
    duration: 'Oct 2024 - Nov 2024',
    startDate: '2024-10',
    endDate: '2024-11',
    description: 'Engineered backend services and collaborated with the development team to build scalable applications.',
    highlights: [
      'Engineered backend services using Node.js, Express.js, and MySQL; achieved a 15% improvement in server response time',
      'Architected and optimised the MySQL database schema, resulting in a 20% increase in data retrieval efficiency',
      'Developed and refined RESTful API endpoints and collaborated with a 3-member team to deliver seamless API-to-frontend integration with full data consistency',
    ],
    techStack: ['Node.js', 'Express.js', 'MySQL', 'REST APIs'],
  },
];

export const socialLinks: SocialLink[] = [
  {
    name: 'GitHub',
    url: 'https://github.com/7vignesh',
    icon: 'github',
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/vignesh-gopikrishnan-3851a1217/',
    icon: 'linkedin',
  },
  {
    name: 'Email',
    url: 'mailto:vigneshgopikrishnan.7@gmail.com',
    icon: 'email',
  },
  {
    name: 'X',
    url: 'https://x.com/Vignesh7123',
    icon: 'x',
  },
];

export const hackathons: Hackathon[] = [
  {
    id: 'kiroween-2026',
    event: 'Kiroween 2026',
    eventUrl: 'https://kiroween.devpost.com/',
    tag: 'Frankenstein category',
    project: 'Warden',
    summary:
      'Browser game that teaches indirect prompt injection, excessive agency and confused-deputy attacks on AI agents. You forge the logs and tickets an AI warden reads, and a deterministic engine decides whether the vault opens. Runs fully client-side, with an optional in-browser WebGPU model.',
    techStack: ['TypeScript', 'WebGPU', 'web-llm', 'Kiro specs', 'MCP', 'fast-check'],
    links: [
      { label: 'play live', url: 'https://7vignesh.github.io/warden/' },
      { label: 'demo video', url: 'https://youtu.be/CdetlAAuGM0' },
      { label: 'github', url: 'https://github.com/7vignesh/warden' },
    ],
  },
  {
    id: 'ready-spec-ship',
    event: 'Ready, Spec, Ship',
    tag: 'sponsored by Kiro',
    project: 'SpecTruth',
    summary:
      'Spec conformance verifier for Kiro projects. When an agent marks a spec task complete, SpecTruth audits that claim against the acceptance criteria and blocks the ship if the code does not back it up. Published on npm.',
    techStack: ['TypeScript', 'Node.js', 'Kiro specs', 'npm'],
    links: [
      { label: 'live', url: 'https://spectruth.vercel.app' },
      { label: 'npm', url: 'https://www.npmjs.com/package/spectruth' },
      { label: 'github', url: 'https://github.com/7vignesh/spectruth' },
    ],
  },
];

export const education: Education[] = [
  {
    id: '1',
    institution: 'RV Institute of Technology and Management',
    degree: 'Master of Computer Applications (MCA)',
    duration: '2024 - 2026',
    grade: 'CGPA: 8.6',
  },
  {
    id: '2',
    institution: "St Joseph's University",
    degree: 'Bachelor of Computer Applications (BCA)',
    duration: '2021 - 2024',
    grade: 'CGPA: 7.8',
  },
];
