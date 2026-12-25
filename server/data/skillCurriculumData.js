
const createEvaluators = (codingEvaluator, languages = []) => [
  {
    type: "MCQ",
    evaluator: "MCQ",
    supportedLanguages: [],
  },
  {
    type: "CODING",
    evaluator: codingEvaluator,
    supportedLanguages: languages,
  },
  {
    type: "DEBUG",
    evaluator: codingEvaluator,
    supportedLanguages: languages,
  },
];

const topic = (
  topicId,
  title,
  level,
  subtopics,
  prerequisites = [],
  evaluator = "JUDGE0",
  languages = []
) => ({
  topicId,
  title,
  level,
  sequence: 1,
  prerequisites,
  subtopics: subtopics.map((item, index) => ({
    subtopicId: item[0],
    title: item[1],
    sequence: index + 1,
  })),
  questionTypes: createEvaluators(evaluator, languages),
  estimatedHours: 2,
});

const skill = (skillId, displayName, description, topics) => ({
  skillId,
  displayName,
  description,
  version: 1,
  active: true,
  topics: topics.map((item, index) => ({
    ...item,
    sequence: index + 1,
  })),
});

const curriculum = [
  skill("javascript", "JavaScript", "JavaScript programming language", [
    topic("js-fundamentals", "JavaScript Fundamentals", "BEGINNER", [
      ["js-var-let-const", "var, let and const"],
      ["js-data-types", "Data Types"],
      ["js-operators", "Operators"],
      ["js-type-conversion", "Type Conversion"],
    ]),
    topic("js-control-flow", "Control Flow", "BEGINNER", [
      ["js-if-else", "If and Else"],
      ["js-switch", "Switch"],
      ["js-loops", "Loops"],
      ["js-break-continue", "Break and Continue"],
    ], ["js-fundamentals"]),
    topic("js-functions", "Functions", "BEGINNER", [
      ["js-function-declaration", "Function Declaration"],
      ["js-function-expression", "Function Expression"],
      ["js-arrow-functions", "Arrow Functions"],
      ["js-parameters", "Parameters and Arguments"],
      ["js-return", "Return Statement"],
    ], ["js-fundamentals"]),
    topic("js-arrays", "Arrays", "INTERMEDIATE", [
      ["js-array-basics", "Array Basics"],
      ["js-array-iteration", "Array Iteration"],
      ["js-map-filter", "Map and Filter"],
      ["js-reduce", "Reduce"],
    ], ["js-functions"]),
    topic("js-objects", "Objects", "INTERMEDIATE", [
      ["js-object-properties", "Properties and Methods"],
      ["js-destructuring", "Destructuring"],
      ["js-spread", "Spread and Rest"],
      ["js-optional-chaining", "Optional Chaining"],
    ], ["js-fundamentals"]),
    topic("js-scope", "Scope and Hoisting", "INTERMEDIATE", [
      ["js-global-scope", "Global Scope"],
      ["js-function-scope", "Function Scope"],
      ["js-block-scope", "Block Scope"],
      ["js-hoisting", "Hoisting and TDZ"],
    ], ["js-functions"]),
    topic("js-closures", "Closures", "ADVANCED", [
      ["js-lexical-scope", "Lexical Scope"],
      ["js-closure-practical", "Practical Closures"],
      ["js-closure-usecases", "Closure Use Cases"],
    ], ["js-functions", "js-scope"]),
    topic("js-async", "Asynchronous JavaScript", "ADVANCED", [
      ["js-callbacks", "Callbacks"],
      ["js-promises", "Promises"],
      ["js-async-await", "Async and Await"],
      ["js-event-loop", "Event Loop"],
    ], ["js-functions"]),
  ]),

  skill("react", "React.js", "Frontend UI library", [
    topic("react-fundamentals", "React Fundamentals", "BEGINNER", [
      ["react-jsx", "JSX"],
      ["react-components", "Components"],
      ["react-props", "Props"],
      ["react-rendering", "Rendering"],
    ], [], "BROWSER"),
    topic("react-state", "State Management Basics", "BEGINNER", [
      ["react-usestate", "useState"],
      ["react-state-updates", "State Updates"],
      ["react-events", "Event Handling"],
    ], ["react-fundamentals"], "BROWSER"),
    topic("react-rendering", "Rendering and Lists", "BEGINNER", [
      ["react-conditional", "Conditional Rendering"],
      ["react-lists", "Lists"],
      ["react-keys", "Keys"],
    ], ["react-state"], "BROWSER"),
    topic("react-forms", "Forms", "INTERMEDIATE", [
      ["react-controlled", "Controlled Inputs"],
      ["react-validation", "Form Validation"],
      ["react-submit", "Form Submission"],
    ], ["react-state"], "BROWSER"),
    topic("react-effects", "Effects", "INTERMEDIATE", [
      ["react-useeffect", "useEffect"],
      ["react-dependencies", "Dependency Array"],
      ["react-cleanup", "Effect Cleanup"],
    ], ["react-state"], "BROWSER"),
    topic("react-hooks", "Advanced Hooks", "ADVANCED", [
      ["react-useref", "useRef"],
      ["react-usememo", "useMemo"],
      ["react-usecallback", "useCallback"],
      ["react-custom-hooks", "Custom Hooks"],
    ], ["react-effects"], "BROWSER"),
    topic("react-routing", "React Routing", "INTERMEDIATE", [
      ["react-routes", "Routes"],
      ["react-navigation", "Navigation"],
      ["react-params", "Route Parameters"],
    ], ["react-fundamentals"], "BROWSER"),
    topic("react-api", "API Integration", "INTERMEDIATE", [
      ["react-fetch", "Fetch and Axios"],
      ["react-loading", "Loading States"],
      ["react-error", "Error States"],
    ], ["react-effects"], "BROWSER"),
  ]),

  skill("html", "HTML", "Web document markup", [
    topic("html-structure", "Document Structure", "BEGINNER", [
      ["html-doctype", "Doctype"],
      ["html-head-body", "Head and Body"],
      ["html-elements", "Elements and Attributes"],
    ], [], "BROWSER"),
    topic("html-text", "Text Elements", "BEGINNER", [
      ["html-headings", "Headings"],
      ["html-paragraphs", "Paragraphs"],
      ["html-formatting", "Text Formatting"],
    ], ["html-structure"], "BROWSER"),
    topic("html-links-media", "Links and Media", "BEGINNER", [
      ["html-links", "Links"],
      ["html-images", "Images"],
      ["html-audio-video", "Audio and Video"],
    ], ["html-structure"], "BROWSER"),
    topic("html-lists-tables", "Lists and Tables", "BEGINNER", [
      ["html-lists", "Lists"],
      ["html-tables", "Tables"],
      ["html-table-structure", "Table Structure"],
    ], ["html-structure"], "BROWSER"),
    topic("html-forms", "Forms", "INTERMEDIATE", [
      ["html-inputs", "Input Types"],
      ["html-labels", "Labels"],
      ["html-validation", "Form Validation"],
    ], ["html-structure"], "BROWSER"),
    topic("html-semantic", "Semantic HTML", "INTERMEDIATE", [
      ["html-header-nav", "Header and Navigation"],
      ["html-main-section", "Main and Section"],
      ["html-article-footer", "Article and Footer"],
    ], ["html-structure"], "BROWSER"),
    topic("html-accessibility", "Accessibility", "ADVANCED", [
      ["html-alt", "Alternative Text"],
      ["html-aria", "ARIA"],
      ["html-keyboard", "Keyboard Accessibility"],
    ], ["html-semantic"], "BROWSER"),
  ]),

  skill("css", "CSS", "Web styling language", [
    topic("css-fundamentals", "CSS Fundamentals", "BEGINNER", [
      ["css-syntax", "CSS Syntax"],
      ["css-selectors", "Selectors"],
      ["css-colors-units", "Colors and Units"],
    ], [], "BROWSER"),
    topic("css-box-model", "Box Model", "BEGINNER", [
      ["css-margin", "Margin"],
      ["css-padding", "Padding"],
      ["css-border", "Border"],
      ["css-sizing", "Width and Height"],
    ], ["css-fundamentals"], "BROWSER"),
    topic("css-typography", "Typography", "BEGINNER", [
      ["css-fonts", "Fonts"],
      ["css-text", "Text Styling"],
      ["css-line-height", "Line Height"],
    ], ["css-fundamentals"], "BROWSER"),
    topic("css-positioning", "Positioning", "INTERMEDIATE", [
      ["css-display", "Display"],
      ["css-position", "Position"],
      ["css-z-index", "Z Index"],
      ["css-overflow", "Overflow"],
    ], ["css-box-model"], "BROWSER"),
    topic("css-flexbox", "Flexbox", "INTERMEDIATE", [
      ["css-flex-direction", "Flex Direction"],
      ["css-justify-content", "Justify Content"],
      ["css-align-items", "Align Items"],
      ["css-flex-wrap", "Flex Wrap"],
    ], ["css-positioning"], "BROWSER"),
    topic("css-grid", "CSS Grid", "INTERMEDIATE", [
      ["css-grid-template", "Grid Templates"],
      ["css-grid-areas", "Grid Areas"],
      ["css-grid-alignment", "Grid Alignment"],
    ], ["css-flexbox"], "BROWSER"),
    topic("css-responsive", "Responsive Design", "ADVANCED", [
      ["css-media-queries", "Media Queries"],
      ["css-breakpoints", "Breakpoints"],
      ["css-fluid-layout", "Fluid Layouts"],
    ], ["css-flexbox", "css-grid"], "BROWSER"),
  ]),

  skill("nodejs", "Node.js", "JavaScript runtime", [
    topic("node-fundamentals", "Node Fundamentals", "BEGINNER", [
      ["node-runtime", "Node Runtime"],
      ["node-npm", "NPM"],
      ["node-modules", "Modules"],
    ]),
    topic("node-filesystem", "File System", "INTERMEDIATE", [
      ["node-fs-read", "Reading Files"],
      ["node-fs-write", "Writing Files"],
      ["node-path", "Path Module"],
    ], ["node-fundamentals"]),
    topic("node-events", "Events", "INTERMEDIATE", [
      ["node-event-emitter", "EventEmitter"],
      ["node-custom-events", "Custom Events"],
    ], ["node-fundamentals"]),
    topic("node-async", "Asynchronous Node.js", "INTERMEDIATE", [
      ["node-callbacks", "Callbacks"],
      ["node-promises", "Promises"],
      ["node-event-loop", "Event Loop"],
    ], ["node-fundamentals"]),
    topic("node-http", "HTTP Server", "INTERMEDIATE", [
      ["node-http-server", "HTTP Server"],
      ["node-request", "Request"],
      ["node-response", "Response"],
    ], ["node-fundamentals"]),
    topic("node-streams", "Streams and Buffers", "ADVANCED", [
      ["node-buffers", "Buffers"],
      ["node-readable", "Readable Streams"],
      ["node-writable", "Writable Streams"],
      ["node-backpressure", "Backpressure"],
    ], ["node-events"]),
    topic("node-workers", "Worker Threads", "ADVANCED", [
      ["node-worker-threads", "Worker Threads"],
      ["node-clustering", "Clustering"],
    ], ["node-async"]),
  ]),

  skill("expressjs", "Express.js", "Node.js web framework", [
    topic("express-fundamentals", "Express Fundamentals", "BEGINNER", [
      ["express-setup", "Setup"],
      ["express-app", "Express Application"],
      ["express-server", "Server"],
    ], [], "API_TEST"),
    topic("express-http", "HTTP Basics", "BEGINNER", [
      ["express-request", "Request"],
      ["express-response", "Response"],
      ["express-status", "Status Codes"],
    ], ["express-fundamentals"], "API_TEST"),
    topic("express-routing", "Routing", "INTERMEDIATE", [
      ["express-route-params", "Route Parameters"],
      ["express-query", "Query Parameters"],
      ["express-router", "Express Router"],
    ], ["express-http"], "API_TEST"),
    topic("express-middleware", "Middleware", "INTERMEDIATE", [
      ["express-custom-middleware", "Custom Middleware"],
      ["express-third-party", "Third Party Middleware"],
      ["express-error-middleware", "Error Middleware"],
    ], ["express-routing"], "API_TEST"),
    topic("express-rest", "REST APIs", "INTERMEDIATE", [
      ["express-crud", "CRUD APIs"],
      ["express-rest-design", "REST Design"],
      ["express-api-status", "API Responses"],
    ], ["express-routing"], "API_TEST"),
    topic("express-validation", "Validation", "INTERMEDIATE", [
      ["express-body-validation", "Body Validation"],
      ["express-sanitization", "Sanitization"],
    ], ["express-middleware"], "API_TEST"),
    topic("express-auth", "Authentication", "ADVANCED", [
      ["express-jwt", "JWT"],
      ["express-authentication", "Authentication"],
      ["express-authorization", "Authorization"],
    ], ["express-middleware"], "API_TEST"),
  ]),

  skill("mongodb", "MongoDB", "NoSQL document database", [
    topic("mongo-fundamentals", "MongoDB Fundamentals", "BEGINNER", [
      ["mongo-database", "Databases"],
      ["mongo-collections", "Collections"],
      ["mongo-documents", "Documents"],
      ["mongo-bson", "BSON"],
    ], [], "MONGO_QUERY"),
    topic("mongo-crud", "CRUD Operations", "BEGINNER", [
      ["mongo-insert", "Insert"],
      ["mongo-find", "Find"],
      ["mongo-update", "Update"],
      ["mongo-delete", "Delete"],
    ], ["mongo-fundamentals"], "MONGO_QUERY"),
    topic("mongo-query", "Query Operators", "INTERMEDIATE", [
      ["mongo-comparison", "Comparison Operators"],
      ["mongo-logical", "Logical Operators"],
      ["mongo-array-query", "Array Queries"],
    ], ["mongo-crud"], "MONGO_QUERY"),
    topic("mongo-projection", "Projection and Sorting", "INTERMEDIATE", [
      ["mongo-projection-fields", "Projection"],
      ["mongo-sort", "Sorting"],
      ["mongo-pagination", "Pagination"],
    ], ["mongo-query"], "MONGO_QUERY"),
    topic("mongo-aggregation", "Aggregation", "ADVANCED", [
      ["mongo-match-group", "Match and Group"],
      ["mongo-project", "Project"],
      ["mongo-lookup", "Lookup"],
    ], ["mongo-query"], "MONGO_QUERY"),
    topic("mongo-indexes", "Indexes", "ADVANCED", [
      ["mongo-single-index", "Single Index"],
      ["mongo-compound-index", "Compound Index"],
      ["mongo-unique-index", "Unique Index"],
    ], ["mongo-query"], "MONGO_QUERY"),
  ]),

  skill("sql", "SQL", "Relational database query language", [
    topic("sql-fundamentals", "SQL Fundamentals", "BEGINNER", [
      ["sql-database", "Database and Tables"],
      ["sql-data-types", "Data Types"],
      ["sql-keys", "Primary and Foreign Keys"],
    ], [], "SQL_EXECUTOR"),
    topic("sql-crud", "SQL CRUD", "BEGINNER", [
      ["sql-select", "SELECT"],
      ["sql-insert", "INSERT"],
      ["sql-update", "UPDATE"],
      ["sql-delete", "DELETE"],
    ], ["sql-fundamentals"], "SQL_EXECUTOR"),
    topic("sql-filtering", "Filtering", "BEGINNER", [
      ["sql-where", "WHERE"],
      ["sql-like", "LIKE"],
      ["sql-between", "BETWEEN"],
      ["sql-in", "IN"],
    ], ["sql-crud"], "SQL_EXECUTOR"),
    topic("sql-aggregation", "Aggregation", "INTERMEDIATE", [
      ["sql-count-sum", "COUNT and SUM"],
      ["sql-group-by", "GROUP BY"],
      ["sql-having", "HAVING"],
    ], ["sql-filtering"], "SQL_EXECUTOR"),
    topic("sql-joins", "Joins", "INTERMEDIATE", [
      ["sql-inner-join", "INNER JOIN"],
      ["sql-left-join", "LEFT JOIN"],
      ["sql-right-join", "RIGHT JOIN"],
    ], ["sql-fundamentals"], "SQL_EXECUTOR"),
    topic("sql-subqueries", "Subqueries", "INTERMEDIATE", [
      ["sql-nested", "Nested Queries"],
      ["sql-correlated", "Correlated Subqueries"],
    ], ["sql-aggregation"], "SQL_EXECUTOR"),
    topic("sql-advanced", "Advanced SQL", "ADVANCED", [
      ["sql-cte", "CTEs"],
      ["sql-window", "Window Functions"],
      ["sql-indexes", "Indexes"],
      ["sql-transactions", "Transactions"],
    ], ["sql-joins"], "SQL_EXECUTOR"),
  ]),

  skill("cpp", "C++", "C++ programming language", [
    topic("cpp-fundamentals", "C++ Fundamentals", "BEGINNER", [
      ["cpp-syntax", "Syntax"],
      ["cpp-variables", "Variables"],
      ["cpp-types", "Data Types"],
      ["cpp-operators", "Operators"],
    ], [], "JUDGE0", ["cpp"]),
    topic("cpp-control-flow", "Control Flow", "BEGINNER", [
      ["cpp-conditions", "Conditions"],
      ["cpp-loops", "Loops"],
      ["cpp-switch", "Switch"],
    ], ["cpp-fundamentals"], "JUDGE0", ["cpp"]),
    topic("cpp-functions", "Functions", "INTERMEDIATE", [
      ["cpp-function-basics", "Functions"],
      ["cpp-overloading", "Overloading"],
      ["cpp-recursion", "Recursion"],
    ], ["cpp-control-flow"], "JUDGE0", ["cpp"]),
    topic("cpp-arrays-strings", "Arrays and Strings", "BEGINNER", [
      ["cpp-arrays", "Arrays"],
      ["cpp-strings", "Strings"],
      ["cpp-multidimensional", "Multidimensional Arrays"],
    ], ["cpp-fundamentals"], "JUDGE0", ["cpp"]),
    topic("cpp-pointers", "Pointers", "INTERMEDIATE", [
      ["cpp-pointer-basics", "Pointers"],
      ["cpp-references", "References"],
      ["cpp-dynamic-memory", "Dynamic Memory"],
    ], ["cpp-functions"], "JUDGE0", ["cpp"]),
    topic("cpp-oop", "Object Oriented Programming", "INTERMEDIATE", [
      ["cpp-classes", "Classes and Objects"],
      ["cpp-constructors", "Constructors"],
      ["cpp-inheritance", "Inheritance"],
      ["cpp-polymorphism", "Polymorphism"],
    ], ["cpp-functions"], "JUDGE0", ["cpp"]),
    topic("cpp-stl", "STL", "ADVANCED", [
      ["cpp-vector", "Vector"],
      ["cpp-map-set", "Map and Set"],
      ["cpp-stack-queue", "Stack and Queue"],
      ["cpp-algorithms", "STL Algorithms"],
    ], ["cpp-arrays-strings"], "JUDGE0", ["cpp"]),
  ]),

  skill("java", "Java", "Java programming language", [
    topic("java-fundamentals", "Java Fundamentals", "BEGINNER", [
      ["java-syntax", "Syntax"],
      ["java-variables", "Variables"],
      ["java-types", "Data Types"],
      ["java-operators", "Operators"],
    ], [], "JUDGE0", ["java"]),
    topic("java-control-flow", "Control Flow", "BEGINNER", [
      ["java-conditions", "Conditions"],
      ["java-loops", "Loops"],
      ["java-switch", "Switch"],
    ], ["java-fundamentals"], "JUDGE0", ["java"]),
    topic("java-arrays-strings", "Arrays and Strings", "BEGINNER", [
      ["java-arrays", "Arrays"],
      ["java-string", "String"],
      ["java-stringbuilder", "StringBuilder"],
    ], ["java-fundamentals"], "JUDGE0", ["java"]),
    topic("java-oop", "OOP", "INTERMEDIATE", [
      ["java-classes", "Classes and Objects"],
      ["java-constructors", "Constructors"],
      ["java-encapsulation", "Encapsulation"],
      ["java-polymorphism", "Polymorphism"],
    ], ["java-fundamentals"], "JUDGE0", ["java"]),
    topic("java-exceptions", "Exception Handling", "INTERMEDIATE", [
      ["java-try-catch", "Try and Catch"],
      ["java-checked", "Checked Exceptions"],
      ["java-custom", "Custom Exceptions"],
    ], ["java-oop"], "JUDGE0", ["java"]),
    topic("java-collections", "Collections", "INTERMEDIATE", [
      ["java-list", "List"],
      ["java-set", "Set"],
      ["java-map", "Map"],
      ["java-queue", "Queue"],
    ], ["java-arrays-strings"], "JUDGE0", ["java"]),
    topic("java-advanced", "Advanced Java", "ADVANCED", [
      ["java-generics", "Generics"],
      ["java-lambda", "Lambda Expressions"],
      ["java-streams", "Streams"],
      ["java-threads", "Multithreading"],
    ], ["java-collections"], "JUDGE0", ["java"]),
  ]),

  skill("python", "Python", "Python programming language", [
    topic("python-fundamentals", "Python Fundamentals", "BEGINNER", [
      ["python-syntax", "Syntax"],
      ["python-variables", "Variables"],
      ["python-types", "Data Types"],
      ["python-operators", "Operators"],
    ], [], "JUDGE0", ["python"]),
    topic("python-control-flow", "Control Flow", "BEGINNER", [
      ["python-conditions", "Conditions"],
      ["python-loops", "Loops"],
      ["python-match", "Match"],
    ], ["python-fundamentals"], "JUDGE0", ["python"]),
    topic("python-functions", "Functions", "BEGINNER", [
      ["python-def", "Function Definition"],
      ["python-arguments", "Arguments"],
      ["python-scope", "Scope"],
      ["python-recursion", "Recursion"],
    ], ["python-control-flow"], "JUDGE0", ["python"]),
    topic("python-collections", "Collections", "INTERMEDIATE", [
      ["python-lists", "Lists"],
      ["python-tuples", "Tuples"],
      ["python-sets", "Sets"],
      ["python-dictionaries", "Dictionaries"],
    ], ["python-fundamentals"], "JUDGE0", ["python"]),
    topic("python-oop", "OOP", "INTERMEDIATE", [
      ["python-classes", "Classes"],
      ["python-inheritance", "Inheritance"],
      ["python-polymorphism", "Polymorphism"],
    ], ["python-functions"], "JUDGE0", ["python"]),
    topic("python-files", "File Handling", "INTERMEDIATE", [
      ["python-read-write", "Reading and Writing"],
      ["python-json", "JSON"],
      ["python-exceptions", "Exceptions"],
    ], ["python-fundamentals"], "JUDGE0", ["python"]),
    topic("python-advanced", "Advanced Python", "ADVANCED", [
      ["python-decorators", "Decorators"],
      ["python-generators", "Generators"],
      ["python-iterators", "Iterators"],
      ["python-context", "Context Managers"],
    ], ["python-functions"], "JUDGE0", ["python"]),
  ]),

skill("dsa", "Data Structures and Algorithms", "Problem solving and algorithms", [
  topic("dsa-complexity", "Complexity Analysis", "BEGINNER", [
    ["dsa-time-complexity", "Time Complexity"],
    ["dsa-space-complexity", "Space Complexity"],
    ["dsa-big-o", "Big O"],
  ], [], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-arrays", "Arrays", "BEGINNER", [
    ["dsa-traversal", "Traversal"],
    ["dsa-prefix-sum", "Prefix Sum"],
    ["dsa-subarrays", "Subarrays"],
  ], ["dsa-complexity"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-strings", "Strings", "BEGINNER", [
    ["dsa-frequency", "Frequency Counting"],
    ["dsa-palindrome", "Palindrome"],
    ["dsa-pattern", "Pattern Matching"],
  ], ["dsa-arrays"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-search-sort", "Searching and Sorting", "INTERMEDIATE", [
    ["dsa-linear-search", "Linear Search"],
    ["dsa-binary-search", "Binary Search"],
    ["dsa-sorting", "Sorting Algorithms"],
  ], ["dsa-arrays"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-linked-list", "Linked Lists", "INTERMEDIATE", [
    ["dsa-singly-list", "Singly Linked List"],
    ["dsa-doubly-list", "Doubly Linked List"],
    ["dsa-reversal", "List Reversal"],
  ], ["dsa-arrays"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-stack-queue", "Stacks and Queues", "INTERMEDIATE", [
    ["dsa-stack", "Stack"],
    ["dsa-queue", "Queue"],
    ["dsa-deque", "Deque"],
  ], ["dsa-arrays"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-trees", "Trees", "ADVANCED", [
    ["dsa-binary-tree", "Binary Trees"],
    ["dsa-bst", "Binary Search Trees"],
    ["dsa-traversals", "Tree Traversals"],
    ["dsa-heaps", "Heaps"],
  ], ["dsa-recursion"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-functions", "Functions for Problem Solving", "BEGINNER", [
    ["dsa-function-basics", "Function Basics"],
    ["dsa-function-parameters", "Function Parameters"],
    ["dsa-function-return", "Return Values"],
    ["dsa-function-calls", "Function Calls"],
  ], ["dsa-complexity"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-recursion", "Recursion", "INTERMEDIATE", [
    ["dsa-base-case", "Base Cases"],
    ["dsa-call-stack", "Call Stack"],
    ["dsa-backtracking", "Backtracking"],
  ], ["dsa-functions"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-graphs", "Graphs", "ADVANCED", [
    ["dsa-graph-representation", "Graph Representation"],
    ["dsa-bfs", "BFS"],
    ["dsa-dfs", "DFS"],
    ["dsa-shortest-path", "Shortest Paths"],
  ], ["dsa-trees", "dsa-stack-queue"], "JUDGE0", ["javascript", "python", "java", "cpp"]),

  topic("dsa-dp", "Dynamic Programming", "ADVANCED", [
    ["dsa-memoization", "Memoization"],
    ["dsa-tabulation", "Tabulation"],
    ["dsa-dp-patterns", "DP Patterns"],
  ], ["dsa-recursion"], "JUDGE0", ["javascript", "python", "java", "cpp"]),
]),


  skill("git-github", "Git and GitHub", "Version control and collaboration", [
    topic("git-fundamentals", "Git Fundamentals", "BEGINNER", [
      ["git-repository", "Repository"],
      ["git-working-tree", "Working Tree"],
      ["git-staging", "Staging Area"],
    ], [], "COMMAND_SIMULATOR"),
    topic("git-commits", "Commits", "BEGINNER", [
      ["git-add", "Git Add"],
      ["git-commit", "Git Commit"],
      ["git-log", "Git Log"],
      ["git-diff", "Git Diff"],
    ], ["git-fundamentals"], "COMMAND_SIMULATOR"),
    topic("git-remote", "Remote Repositories", "INTERMEDIATE", [
      ["git-clone", "Clone"],
      ["git-fetch", "Fetch"],
      ["git-pull", "Pull"],
      ["git-push", "Push"],
    ], ["git-commits"], "COMMAND_SIMULATOR"),
    topic("git-branching", "Branching and Merging", "INTERMEDIATE", [
      ["git-create-branch", "Create Branch"],
      ["git-merge", "Merge"],
      ["git-branch-strategies", "Branch Strategies"],
    ], ["git-commits"], "COMMAND_SIMULATOR"),
    topic("git-conflicts", "Conflict Resolution", "INTERMEDIATE", [
      ["git-conflict-detection", "Conflict Detection"],
      ["git-conflict-resolution", "Conflict Resolution"],
    ], ["git-branching"], "COMMAND_SIMULATOR"),
    topic("git-history", "Advanced History", "ADVANCED", [
      ["git-reset", "Reset"],
      ["git-revert", "Revert"],
      ["git-rebase", "Rebase"],
      ["git-cherry-pick", "Cherry-pick"],
    ], ["git-branching"], "COMMAND_SIMULATOR"),
    topic("github-collaboration", "GitHub Collaboration", "INTERMEDIATE", [
      ["github-pull-requests", "Pull Requests"],
      ["github-reviews", "Code Reviews"],
      ["github-issues", "Issues"],
    ], ["git-remote"], "COMMAND_SIMULATOR"),
  ]),

  skill("typescript", "TypeScript", "Typed JavaScript language", [
    topic("ts-fundamentals", "TypeScript Fundamentals", "BEGINNER", [
      ["ts-type-annotations", "Type Annotations"],
      ["ts-inference", "Type Inference"],
      ["ts-primitive-types", "Primitive Types"],
    ], [], "JUDGE0", ["typescript"]),
    topic("ts-functions", "Functions", "BEGINNER", [
      ["ts-function-types", "Function Types"],
      ["ts-optional-params", "Optional Parameters"],
      ["ts-return-types", "Return Types"],
    ], ["ts-fundamentals"], "JUDGE0", ["typescript"]),
    topic("ts-objects", "Objects and Arrays", "BEGINNER", [
      ["ts-object-types", "Object Types"],
      ["ts-arrays", "Arrays"],
      ["ts-tuples", "Tuples"],
    ], ["ts-fundamentals"], "JUDGE0", ["typescript"]),
    topic("ts-unions", "Union and Intersection Types", "INTERMEDIATE", [
      ["ts-union", "Union Types"],
      ["ts-intersection", "Intersection Types"],
      ["ts-literals", "Literal Types"],
    ], ["ts-objects"], "JUDGE0", ["typescript"]),
    topic("ts-interfaces", "Interfaces", "INTERMEDIATE", [
      ["ts-interface-basics", "Interfaces"],
      ["ts-type-aliases", "Type Aliases"],
      ["ts-interface-extension", "Interface Extension"],
    ], ["ts-objects"], "JUDGE0", ["typescript"]),
    topic("ts-generics", "Generics", "ADVANCED", [
      ["ts-generic-functions", "Generic Functions"],
      ["ts-generic-interfaces", "Generic Interfaces"],
      ["ts-generic-constraints", "Generic Constraints"],
    ], ["ts-functions", "ts-interfaces"], "JUDGE0", ["typescript"]),
    topic("ts-advanced", "Advanced Types", "ADVANCED", [
      ["ts-type-guards", "Type Guards"],
      ["ts-utility-types", "Utility Types"],
      ["ts-conditional-types", "Conditional Types"],
      ["ts-mapped-types", "Mapped Types"],
    ], ["ts-unions", "ts-generics"], "JUDGE0", ["typescript"]),
  ]),
];

module.exports = curriculum;
