/**
 * SAKURA NIGHT — Single Source of Truth
 * Personal content for Aniket Manna
 *
 * NOTE FOR ANIKET:
 * To update your portfolio facts, simply edit this file!
 * Any item with a TODO placeholder will gracefully display with a clean
 * "coming soon" or disabled state until you fill it in.
 * Never invent fake facts or metrics — keep it authentic!
 */

export const CONTENT = {
  profile: {
    name: "Aniket Manna",
    kanjiName: "アニケット・マンナ",
    role: "B.Tech Computer Science Student | Aspiring Software & AI/ML Developer",
    degree: "B.Tech, Computer Science (First Year | 2026–Present)",
    college: "Newton School of Technology, Ajeenkya DY Patil University, Pune",
    tagline: "Building ideas into intelligent solutions.",
    location: "Pune, Maharashtra, India",
    email: "aniketmanna03@gmail.com",
    github: "https://github.com/aniketmanna03-netizen",
    linkedin: "https://www.linkedin.com/in/aniket-manna-25b287432/",
    goal: "Open to AI/ML and software/web development internships and freelance projects.",
    intro: "First-year B.Tech Computer Science student at Newton School of Technology, Ajeenkya DY Patil University, Pune, with interests in Artificial Intelligence & Machine Learning, web development, and competitive programming. Building foundational skills in programming and software development through coursework, deployed 3D/AI projects, hackathons, and open-source contributions. Seeking opportunities to contribute to practical engineering projects and pursue software development or AI/ML internships.",
    photo: {
      src1200: "/assets/aniket-1200.webp",
      src800: "/assets/aniket-800.webp",
      fallback: "/assets/aniket-fallback.jpg",
      alt: "Aniket Manna — Portrait in olive shirt"
    },
    resume: {
      path: "/assets/resume.pdf",
      available: true,
      label: "View Resume (PDF)",
      activeLabel: "View Resume (PDF)"
    }
  },

  education: [
    {
      institution: "Newton School of Technology (Ajeenkya D. Y. Patil University, Pune)",
      degree: "B.Tech, Computer Science",
      program: "B.Tech, Computer Science (First Year | 2026–Present)",
      graduationYear: "2030 (Expected)",
      isCurrent: true,
      notes: "First-year undergraduate focusing on software development, competitive programming, and intelligent systems."
    },
    {
      institution: "Class XII (Higher Secondary) — 2025",
      board: "West Bengal Board",
      score: "83%",
      isCurrent: false,
      notes: "Completed senior secondary school examination in 2025 with distinction in science."
    },
    {
      institution: "Class X (Secondary Examination)",
      board: "West Bengal Board",
      score: "88%",
      isCurrent: false,
      notes: "Completed secondary education foundation."
    }
  ],

  // Skill meters remain hidden until a numerical level (1-100) is explicitly set in content.js
  skills: [
    {
      id: "python",
      name: "Python",
      category: "Languages & AI/ML",
      focus: "Programming, OCR & backend logic",
      description: "Core language for data structures, algorithms, FastAPI backends, and AI/ML experiments.",
      level: null,
      color: "#4b8bbe",
      proofLabel: "KisanLens AI (FastAPI)",
      proofUrl: "https://kisanlens-ai.vercel.app"
    },
    {
      id: "javascript",
      name: "JavaScript (ES6+)",
      category: "Languages & Algorithms",
      focus: "Web apps, WebGL & open source algorithms",
      description: "Interactive 3D apps, unit-tested algorithms, and open-source PRs in S-AI-Projects.",
      level: null,
      color: "#f7df1e",
      proofLabel: "S-AI-Projects PRs (#63–#75)",
      proofUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/75"
    },
    {
      id: "cpp",
      name: "C++",
      category: "Systems & Competitive Programming",
      focus: "Currently learning DSA & CP",
      description: "Memory management, STL, competitive programming foundations, and OOP.",
      level: null,
      color: "#00599c",
      proofLabel: "GitHub Profile",
      proofUrl: "https://github.com/aniketmanna03-netizen"
    },
    {
      id: "frontend",
      name: "HTML5 & CSS3",
      category: "Frontend Architecture",
      focus: "Responsive UI & animations",
      description: "Semantic markup, responsive CSS Grid/Flexbox, custom properties, and UI transitions.",
      level: null,
      color: "#e34f26",
      proofLabel: "Mirchi & More (Live)",
      proofUrl: "https://silly-kataifi-8e99d7.netlify.app/"
    },
    {
      id: "frameworks",
      name: "React, Three.js & Vite",
      category: "Frameworks & 3D Libraries",
      focus: "Interactive 3D web experiences",
      description: "Building real-time WebGL worlds, GSAP timelines, and component-driven React interfaces.",
      level: null,
      color: "#61dafb",
      proofLabel: "Perplexity Explorer (Live)",
      proofUrl: "https://perplexity-explorer-omega.vercel.app"
    },
    {
      id: "backend",
      name: "FastAPI, Express.js & PHP",
      category: "Backend Technologies",
      focus: "APIs, OCR pipelines & LLM proxies",
      description: "Server-side APIs, secure LLM chat proxies, and OCR processing endpoints.",
      level: null,
      color: "#10b981",
      proofLabel: "RAX Mini LLM Lab",
      proofUrl: "https://mini-llm-web.vercel.app"
    },
    {
      id: "tools",
      name: "Git, GitHub & VS Code",
      category: "Developer Tools",
      focus: "Version control, PRs & workflow",
      description: "Branching, Jest testing, code reviews, and collaborative open-source PR workflows.",
      level: null,
      color: "#f05032",
      proofLabel: "S-AI-Projects Repo",
      proofUrl: "https://github.com/S-AI-Projects/javascript-algorithms"
    }
  ],

  projects: [
    {
      id: "kisanlens",
      title: "KisanLens AI",
      tagline: "3D Agricultural AI pesticide label reader for Indian farmers",
      description: "A cinematic 3D agricultural AI platform translating technical pesticide container labels into clear guidance across Indian languages with real Tesseract OCR scanning and evidence inspection.",
      problemStatement: "Small-print chemical pesticide labels are hard for farmers to read and understand safely.",
      solution: "Scans label photos via Tesseract OCR and extracts trade name, active ingredient, dosage, waiting period, and safety rules in English, Hindi, and Marathi.",
      architecture: "React + Three.js (R3F) Frontend -> FastAPI /api/scan -> Tesseract OCR + Agronomic Parser -> Evidence Split-View",
      contribution: "Built 3D interactive bottle UI, holographic scan overlay, multilingual cards, and Vercel deployment.",
      tech: ["React", "Three.js", "TypeScript", "FastAPI", "Tesseract OCR", "Vite"],
      status: "Live on Vercel",
      statusIsTODO: false,
      repoUrl: "https://github.com/aniketmanna03-netizen/checkmates_PR",
      readmeUrl: "https://github.com/aniketmanna03-netizen/checkmates_PR#readme",
      demoUrl: "https://kisanlens-ai.vercel.app",
      imagePlaceholder: "linear-gradient(135deg, #0d321d 0%, #17522d 50%, #082113 100%)",
      glyph: "葉"
    },
    {
      id: "perplexity-explorer",
      title: "Perplexity Explorer",
      tagline: "3D WebGL Language Model Surprise & Token Probability Galaxy",
      description: "Interactive 3D WebGL experience visualizing information theory, token conditional probabilities, and DistilGPT-2 perplexity in real time using a client-side Web Worker and 50,257-token GPU point cloud.",
      problemStatement: "LLM perplexity and token probability distributions feel abstract when shown only as numbers.",
      solution: "Runs DistilGPT-2 in-browser via Web Worker and maps token surprise into a 50,257-point 3D galaxy and dynamic monolith bars.",
      architecture: "User Prompt -> Web Worker (Transformers.js DistilGPT-2 q8) -> Log-Softmax over 50k logits -> Three.js GPU Particles & Monoliths",
      contribution: "Implemented client-side inference worker, log-sum-exp probability engine, and 3D WebGL scenes.",
      tech: ["Three.js", "GSAP", "Lenis", "Transformers.js", "DistilGPT-2", "Vite"],
      status: "Live on Vercel",
      statusIsTODO: false,
      repoUrl: null,
      readmeUrl: null,
      demoUrl: "https://perplexity-explorer-omega.vercel.app",
      imagePlaceholder: "linear-gradient(135deg, #071a14 0%, #0f382d 50%, #040d0a 100%)",
      glyph: "星"
    },
    {
      id: "mini-llm-web",
      title: "RAX — Mini LLM Lab",
      tagline: "Interactive LLM Internals Workbench & 3D Softmax Playground",
      description: "Interactive educational lab showcasing BPE Tokenization, 3D PCA Vector Embeddings, Self-Attention Q·K^T Heatmaps, and a streaming Chat Playground with 3D Softmax probability bars.",
      problemStatement: "Beginners struggle to connect BPE tokenization, embeddings, and attention math to real LLM chat outputs.",
      solution: "Combines interactive BPE/PCA/Attention visualizers with a secure Express.js chat proxy and 3D Softmax bars.",
      architecture: "Browser Workbench (Three.js + Canvas) <-> Express.js Proxy (/api/chat) <-> OpenRouter LLM Stream",
      contribution: "Built the 6-slide interactive lab, 3D Softmax visualizer, and Express.js API proxy.",
      tech: ["Three.js", "JavaScript", "Express.js", "BPE Tokenizer", "PCA", "LLM"],
      status: "Live on Vercel",
      statusIsTODO: false,
      repoUrl: null,
      readmeUrl: null,
      demoUrl: "https://mini-llm-web.vercel.app",
      imagePlaceholder: "linear-gradient(135deg, #1b0f36 0%, #341c6b 50%, #0d071c 100%)",
      glyph: "知"
    },
    {
      id: "restaurant",
      title: "Mirchi & More — Restaurant Ordering",
      tagline: "Custom-branded online ordering, UPI checkout & kitchen portal",
      description: "Interactive restaurant ordering website with menu, cart, UPI payment verification flow, live prep ETA tracking, and seller kitchen dashboard.",
      problemStatement: "Local kitchens need a lightweight online ordering and UPI verification portal without third-party commission overhead.",
      solution: "Provides cart checkout, UPI order tracking, prep ETA countdown, and a PIN-protected seller kitchen dashboard.",
      architecture: "Single-Page Responsive Frontend -> LocalStorage Order State -> Buyer Cart & Seller Verification Panel",
      contribution: "Designed and built the complete storefront, UPI verification flow, and kitchen dashboard.",
      tech: ["HTML", "CSS", "JavaScript", "Netlify"],
      isPlannedStack: false,
      status: "Live on Netlify",
      statusIsTODO: false,
      repoUrl: null,
      readmeUrl: null,
      demoUrl: "https://silly-kataifi-8e99d7.netlify.app/",
      imagePlaceholder: "linear-gradient(135deg, #381a0e 0%, #612c14 50%, #210d05 100%)",
      glyph: "膳"
    },
    {
      id: "python-mini",
      title: "Python Mini Projects",
      tagline: "Algorithmic exercises & mini programs",
      description: "A growing collection of focused Python programs practising functions, recursion, lists, number theory (palindrome, prime numbers, Armstrong numbers), and a bigram language model exercise.",
      tech: ["Python", "Algorithms", "NLP Bigrams", "Recursion"],
      status: "Ongoing Learning Collection",
      statusIsTODO: false,
      repoUrl: null,
      demoUrl: null,
      imagePlaceholder: "linear-gradient(135deg, #121c38 0%, #1e336b 50%, #0a1124 100%)",
      glyph: "算"
    }
  ],

  openSourceContributions: {
    repoName: "S-AI-Projects/javascript-algorithms",
    repoUrl: "https://github.com/S-AI-Projects/javascript-algorithms",
    githubUsername: "aniketmanna03-netizen",
    prs: [
      {
        taskId: "R51-T031",
        prNumber: 63,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/63",
        status: "open",
        title: "Lock down the contract of knapsackMatrix",
        problemStatement: "0/1 knapsack single-item handling lacked regression coverage and could select zero-value items.",
        codeModified: "src/algorithms/sets/knapsack-problem/Knapsack.js, src/algorithms/sets/knapsack-problem/__test__/Knapsack.test.js, work/R51-T031/check.py",
        technicalExplanation: "Fixed single-item handling so zero-value items are not selected, added 9 focused Jest regression tests covering single-item and zero-value cases, and added an automated verification script.",
        whyImplemented: "Ensures strict 0/1 knapsack contract correctness and prevents zero-value items from polluting optimal solutions."
      },
      {
        taskId: "R51-T032",
        prNumber: 64,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/64",
        status: "open",
        title: "Define supported boundaries of shortestCommonSupersequence (Fixes #32)",
        problemStatement: "Supported input domain, empty/singleton boundaries, and immutability guarantees for shortestCommonSupersequence were undocumented and untested.",
        codeModified: "src/algorithms/sets/shortest-common-supersequence/README.md, shortestCommonSupersequence.js, __test__/shortestCommonSupersequence.test.js, work/R51-T032/check.py",
        technicalExplanation: "Documented formal preconditions/postconditions in JSDoc and a boundary table in README.md, and added 7 focused Jest boundary tests (empty, one-empty, singleton, ordinary inputs, and non-mutation) with an automated runner.",
        whyImplemented: "Locks down edge-case behavior and purity guarantees without altering existing runtime logic."
      },
      {
        taskId: "R51-T033",
        prNumber: 65,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/65",
        status: "open",
        title: "Cross-check regularExpressionMatching against independent reference (Fixes #33)",
        problemStatement: "Dynamic programming regex matcher lacked independent differential validation against a reference implementation across edge and ordinary patterns.",
        codeModified: "src/algorithms/string/regular-expression-matching/regularExpressionMatching.js, README.md, __test__/regularExpressionMatching.test.js, work/R51-T033/",
        technicalExplanation: "Cross-checked the DP matcher against an independent recursive backtracking reference and native JS RegExp across 24 enumerated test cases, documented contract preconditions with source-line citations, and verified input non-mutation.",
        whyImplemented: "Differential testing against independent implementations catches subtle DP state-transition bugs."
      },
      {
        taskId: "R51-T034",
        prNumber: 66,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/66",
        status: "open",
        title: "Test invariants of hanoiTowerRecursive (Fixes #34)",
        problemStatement: "Recursive Tower of Hanoi solver lacked property-based invariant tests and mutation detection for legal disc moves.",
        codeModified: "src/algorithms/uncategorized/hanoi-tower/hanoiTower.js, __test__/hanoiTower.test.js, work/R51-T034/",
        technicalExplanation: "Added property tests verifying 2^n - 1 move count, legal disc ordering, disc conservation across poles, and deterministic transfer over 100 seeded configurations plus a mutation check.",
        whyImplemented: "Verifies mathematical invariants hold across arbitrary valid disc counts rather than only hardcoded examples."
      },
      {
        taskId: "R51-T035",
        prNumber: 67,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/67",
        status: "open",
        title: "Make VisitMetadata verification repeatable with input isolation tests (Fixes #35)",
        problemStatement: "VisitMetadata in graphBridges.js was not exported for direct unit testing and lacked deterministic input-isolation verification.",
        codeModified: "src/algorithms/graph/bridges/graphBridges.js, __test__/graphBridges.test.js, work/R51-T035/",
        technicalExplanation: "Added a named export for VisitMetadata without changing the default graphBridges export, documented its deterministic contract in JSDoc, and added 3 isolation tests for smallest and ordinary inputs.",
        whyImplemented: "Enables repeatable, isolated unit verification of graph bridge metadata without breaking existing imports."
      },
      {
        taskId: "R51-T036",
        prNumber: 75,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/75",
        status: "open",
        title: "Extract matchesSeekElement predicate in linearSearch for clarity (Fixes #36)",
        problemStatement: "Inline equality check inside linearSearch loop reduced readability and lacked locked-down fixture evidence.",
        codeModified: "src/algorithms/search/linear-search/linearSearch.js, __test__/linearSearch.test.js, work/R51-T036/",
        technicalExplanation: "Extracted `const matchesSeekElement = (element) => comparator.equal(element, seekElement)` before the loop, added regression tests for match/miss/duplicates/call-order, and verified byte-identical before/after evidence.",
        whyImplemented: "Improves code legibility for one coherent responsibility while proving zero behavioral drift."
      },
      {
        taskId: "R51-T037",
        prNumber: 68,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/68",
        status: "open",
        title: "Publish runnable charCodes example with worked tests for PolynomialHash (Fixes #37)",
        problemStatement: "PolynomialHash charCodes behavior and Horner's method state transitions lacked a concrete, executable worked example.",
        codeModified: "src/algorithms/cryptography/polynomial-hash/PolynomialHash.js, __test__/PolynomialHash.test.js, work/R51-T037/",
        technicalExplanation: "Expanded hash() JSDoc with step-by-step traces for 'a' ([97] -> 97) and 'ab' ([97, 98] -> 51) and added 3 Jest tests asserting the exact documented outputs.",
        whyImplemented: "Keeps documentation trustworthy by backing worked examples with executable assertions."
      },
      {
        taskId: "R51-T038",
        prNumber: 72,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/72",
        status: "open",
        title: "Cover failure-path behavior and A->B->C node-link fixture for DoublyLinkedList (Fixes #38)",
        problemStatement: "DoublyLinkedList null-return failure paths and three-node link integrity lacked explicit documentation and isolated assertions.",
        codeModified: "src/data-structures/doubly-linked-list/DoublyLinkedList.js, README.md, __test__/DoublyLinkedList.test.js, work/R51-T038/",
        technicalExplanation: "Documented the null-sentinel contract for delete, deleteTail, deleteHead, and find with source-line citations, and added tests verifying A->B->C forward/backward links and failure branches.",
        whyImplemented: "Prevents silent pointer corruption in linked-list mutations and clarifies total-function failure semantics."
      },
      {
        taskId: "R51-T039",
        prNumber: 73,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/73",
        status: "open",
        title: "Measure O(n*m) scaling of longestCommonSubsequence with correctness fixtures (Fixes #39)",
        problemStatement: "LCS lacked machine-independent complexity verification and explicit O(n*m) scaling documentation.",
        codeModified: "src/algorithms/sets/longest-common-subsequence/longestCommonSubsequence.js, __test__/longestCommonSubsequence.test.js, work/R51-T039/",
        technicalExplanation: "Documented O(n*m) time/space complexity in JSDoc, added correctness fixtures (empty, ordinary, disjoint), and measured DP cell-fill operation counts across n=4, 8, 16 instead of flaky wall-clock timers.",
        whyImplemented: "Operation-count assertions verify quadratic O(n*m) scaling deterministically regardless of CPU speed."
      },
      {
        taskId: "R51-T040",
        prNumber: 74,
        prUrl: "https://github.com/S-AI-Projects/javascript-algorithms/pull/74",
        status: "open",
        title: "Add mutation-resistant regression tests for combineWithRepetitions (Fixes #40)",
        problemStatement: "combineWithRepetitions lacked regression tests capable of catching an off-by-one slice mutation that disables self-repetition.",
        codeModified: "src/algorithms/sets/combinations/combineWithRepetitions.js, __test__/combineWithRepetitions.test.js, work/R51-T040/",
        technicalExplanation: "Documented the protected `comboOptions.slice(optionIndex)` condition in JSDoc and added 6 mutation-resistant tests proving changing it to `slice(optionIndex + 1)` fails immediately.",
        whyImplemented: "Protects the core self-repetition invariant against accidental off-by-one regressions."
      }
    ]
  },

  achievements: [
    {
      id: "scratch",
      title: "Top 10 — Scratch Hackathon",
      organization: "Scratch Hackathon",
      description: "Selected among the top 10 finalists; led a collaborative team of three developers.",
      year: "2024",
      highlight: "Team Lead & Top 10 Finalist"
    },
    {
      id: "ish",
      title: "ISH Top 10 — College",
      organization: "College Event",
      description: "Achieved Top 10 ranking in college-wide competitive event.",
      year: "TODO: Year",
      eventDetails: "TODO: Full event name & date"
    },
    {
      id: "hackathons",
      title: "Buildathons & Hackathons",
      organization: "Developer Community",
      description: "Active participant in college and online technical hackathons and buildathons.",
      year: "Ongoing",
      eventDetails: "TODO: Specific hackathon names and dates"
    },
    {
      id: "clubs",
      title: "College Technical & Creative Clubs",
      organization: "Newton School of Technology",
      description: "Active member contributing to collaborative campus communities.",
      subItems: [
        "Gaming Club",
        "Competitive Programming Club",
        "Open Source Club",
        "Communication Club"
      ]
    }
  ],

  currentlyLearning: [
    {
      topic: "C++",
      status: "Active learning — data structures & competitive programming",
      details: "Focusing on pointers, standard template library (STL), and algorithmic efficiency."
    },
    {
      topic: "AI / Machine Learning",
      status: "Exploring core fundamentals",
      details: "TODO: Specific topics (e.g. neural networks, linear regression, transformers)."
    },
    {
      topic: "Software Development Craft",
      status: "Continuous project-based growth",
      details: "Improving code architecture, clean patterns, and end-to-end fullstack deployment."
    }
  ],

  branches: [
    { id: "about", kanji: "私", label: "About", sub: "Profile & Philosophy" },
    { id: "skills", kanji: "技", label: "Skills", sub: "Orbital Constellation" },
    { id: "projects", kanji: "作品", label: "Projects", sub: "Interactive Coverflow" },
    { id: "games", kanji: "遊", label: "Games", sub: "Shrine Arcade" },
    { id: "achievements", kanji: "実績", label: "Achievements", sub: "Lantern Chamber" },
    { id: "journey", kanji: "旅", label: "Journey", sub: "Makimono Scroll" },
    { id: "contact", kanji: "連絡", label: "Contact", sub: "Origami Letter" }
  ]
};
