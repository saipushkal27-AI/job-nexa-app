/**
 * AI Interview Preparation & Mock Simulator Service
 * Generates role-specific questions across technical, behavioral, and leadership tracks.
 * Evaluates candidate responses across technical accuracy, STAR methodology, and communication.
 */

const INTERVIEW_QUESTION_BANKS = {
  software_engineering: [
    {
      id: "q_swe_1",
      question: "How would you design a distributed caching layer for a high-traffic e-commerce platform during flash sales? Explain cache invalidation and thundering herd prevention.",
      track: "Technical & System Architecture",
      category: "System Design",
      difficulty: "Senior",
      focusAreas: ["Redis Cluster", "Cache Aside", "Probabilistic Early Expiration", "Mutex Locking"],
      suggestedPoints: [
        "Explain Cache-Aside vs Write-Through patterns.",
        "Address Thundering Herd (Cache Stampede) using mutex locking or XFetch probabilistic early expiration.",
        "Discuss Redis cluster replication, sharding by product ID, and multi-region read replicas.",
        "Mention circuit breakers and graceful degradation when cache fails."
      ],
      modelAnswer: "To handle flash sales without crippling our primary relational database, I would implement a multi-tier caching architecture with Redis Cluster. For read-heavy catalog items, we use the Cache-Aside pattern with TTL jitter to prevent simultaneous mass expirations. To eliminate the thundering herd problem where thousands of concurrent requests miss the cache and hit the DB simultaneously, I apply distributed mutex locks or probabilistic early expiration (XFetch algorithm). For high-contention inventory decrements, we execute atomic Redis Lua scripts to guard stock levels before persisting asynchronously to PostgreSQL via Kafka queues. Finally, we install Circuit Breakers with Fallback Caches in front of downstream databases to guarantee nine-nines uptime."
    },
    {
      id: "q_swe_2",
      question: "Explain the event loop in Node.js. How does it handle non-blocking asynchronous I/O, and what is the difference between process.nextTick() and setImmediate()?",
      track: "Technical Core",
      category: "Node.js Internals",
      difficulty: "Mid-Level",
      focusAreas: ["Libuv", "Event Loop Phases", "Microtasks vs Macrotasks", "Thread Pool"],
      suggestedPoints: [
        "Mention Libuv C library providing event loop and thread pool for file/DNS operations.",
        "Detail event loop phases: Timers, Pending Callbacks, Idle/Prepare, Poll, Check, Close.",
        "Explain that process.nextTick() executes in the microtask queue before the next phase begins.",
        "Explain that setImmediate() executes specifically in the Check phase."
      ],
      modelAnswer: "Node.js operates on a single-threaded event-driven architecture powered by V8 and the Libuv C library. While JavaScript execution is single-threaded, asynchronous I/O tasks like file reading or network requests are offloaded to OS kernel asynchronous primitives or Libuv's thread pool. The event loop cycles through distinct phases: Timers (setTimeout/setInterval), Pending Callbacks, Poll (retrieving I/O events), Check (setImmediate), and Close callbacks. The key distinction between process.nextTick() and setImmediate() is that process.nextTick() is not part of the Libuv event loop itself; it runs immediately on the microtask queue right after the current operation finishes and before moving to any new event loop phase. In contrast, setImmediate() is queued for the Check phase of the next loop iteration."
    },
    {
      id: "q_swe_3",
      question: "Walk me through how you optimize a React web application with sluggish render performance and heavy re-renders.",
      track: "Technical Core",
      category: "Frontend Performance",
      difficulty: "Senior",
      focusAreas: ["React DevTools Profiler", "useMemo / useCallback", "Virtualization", "Code Splitting"],
      suggestedPoints: [
        "Use React DevTools Profiler to identify components with long render durations.",
        "Isolate state changes to local components instead of lifting unnecessarily to root.",
        "Utilize memoization (React.memo, useMemo, useCallback) carefully to avoid recreating references.",
        "Implement windowing/virtualization (react-window) for large lists.",
        "Dynamic import code-splitting via React.lazy and Suspense."
      ],
      modelAnswer: "When tackling React performance bottlenecks, I start with measurement rather than premature optimization. I record user interactions with the React DevTools Profiler to pinpoint which components re-render needlessly. First, I refactor state locality—pushing state down to the lowest sub-tree that consumes it, preventing cascading parent re-renders. For large collections, I integrate list virtualization (react-window) so only DOM nodes in the visible viewport are mounted. Next, I apply React.memo combined with useMemo and useCallback for stable callback references passed to expensive child trees. Finally, I leverage route-based and component-level code-splitting with React.lazy and Suspense to minimize initial bundle parsing overhead."
    }
  ],
  ai_ml: [
    {
      id: "q_ai_1",
      question: "Explain the difference between Fine-Tuning and Retrieval-Augmented Generation (RAG). When would you choose one over the other in an enterprise production architecture?",
      track: "AI & Machine Learning",
      category: "Generative AI Systems",
      difficulty: "Senior",
      focusAreas: ["RAG vs Fine-Tuning", "Hallucination Control", "Dynamic Data", "Model Adaptation"],
      suggestedPoints: [
        "RAG is optimal for dynamic, frequently updated proprietary knowledge without retraining.",
        "Fine-tuning adapts model style, tone, specialized domain syntax, or internal reasoning patterns.",
        "RAG provides auditability and source citations, drastically reducing hallucinations.",
        "Hybrid approach: Fine-tune for specialized format/task, use RAG for real-time document grounding."
      ],
      modelAnswer: "RAG and Fine-Tuning solve complementary challenges. RAG acts like an open-book exam: it retrieves fresh, authoritative context from external vector databases or search engines at query time and injects it into the prompt. It is ideal when organizational knowledge changes daily, when verifiable citations and zero-hallucination guardrails are mandatory, and when compute costs must stay low. Fine-Tuning, on the other hand, is like deep memorization: it adjusts the underlying neural model weights to instill specialized vocabulary, tone, output schemas (e.g. strict JSON or proprietary medical classifications), or novel reasoning styles. For enterprise production, I usually recommend starting with RAG for knowledge accuracy; if the model struggles with complex adherence to domain formats, we fine-tune a smaller open-source model (like Llama or Mistral) and still supply it with RAG context."
    }
  ],
  behavioral_hr: [
    {
      id: "q_hr_1",
      question: "Tell me about a time when you experienced a serious technical disagreement with a team member or architect. How did you resolve it?",
      track: "Behavioral & Leadership",
      category: "Conflict Resolution & Collaboration",
      difficulty: "All Levels",
      focusAreas: ["STAR Method", "Objective Benchmarking", "Empathy", "Team First"],
      suggestedPoints: [
        "Frame using STAR: Situation, Task, Action, Result.",
        "Focus on objective data and benchmarks rather than subjective opinions.",
        "Show respect for the colleague's technical perspective.",
        "Demonstrate commitment to the team outcome once a decision was finalized."
      ],
      modelAnswer: "In my previous role at Vanguard Tech (Situation), our engineering team was divided on whether to rewrite our messaging layer using gRPC or GraphQL for our mobile microservices. The lead architect championed gRPC for binary serialization efficiency, whereas our mobile team wanted GraphQL to reduce payload roundtrips (Task). Instead of debating theoretical opinions, I proposed running a rapid two-day proof-of-concept benchmark under simulated 3G cellular network constraints (Action). We gathered empirical latency and payload size metrics. The data revealed that while gRPC saved 15% bandwidth, GraphQL reduced client roundtrips by 60% due to nested queries. We presented these objective metrics collaboratively, and the architect agreed that GraphQL provided a superior mobile user experience. We shipped the migration on time, cutting median mobile load time by 35% with zero regressions (Result)."
    },
    {
      id: "q_hr_2",
      question: "Describe a project where an unexpected production outage or critical bug occurred right before a launch deadline. How did you handle the pressure and lead the resolution?",
      track: "Behavioral & Leadership",
      category: "Crisis Management & Ownership",
      difficulty: "Senior",
      focusAreas: ["Composure", "Blameless Post-Mortem", "Customer Communication", "Root Cause Analysis"],
      suggestedPoints: [
        "Demonstrate emotional composure under high-stakes pressure.",
        "Highlight methodical triage and communication with stakeholders.",
        "Emphasize blameless culture and systemic prevention post-incident."
      ],
      modelAnswer: "Two hours before our scheduled enterprise customer rollout, our automated integration canary started failing due to a database deadlock in our billing transaction pipeline. Rather than panicking, I immediately gathered the on-call engineer and product owner to assess customer blast radius. I made the call to pause the public deployment gate to protect user accounts, and established an incident Slack channel with 15-minute stakeholder status updates. I isolated the deadlock to an un-indexed foreign key lock contention during bulk inserts, rolled out an emergency patch to our staging environment, and verified the fix under double peak traffic load. After successful verification, we executed the release 90 minutes later with 100% data integrity. The next day, I led a blameless post-mortem and instituted automated schema lock linter checks in our CI pipeline to ensure that class of bug could never reach production again."
    }
  ]
};

export class InterviewService {
  /**
   * Retrieves interview questions based on track, role, and experience level
   */
  static getQuestions({ track, role, experienceLevel }) {
    let pool = [];

    if (track === "hr" || track === "behavioral") {
      pool = INTERVIEW_QUESTION_BANKS.behavioral_hr;
    } else if (track === "ai" || track === "ml") {
      pool = [...INTERVIEW_QUESTION_BANKS.ai_ml, ...INTERVIEW_QUESTION_BANKS.software_engineering];
    } else {
      pool = [...INTERVIEW_QUESTION_BANKS.software_engineering, ...INTERVIEW_QUESTION_BANKS.behavioral_hr];
    }

    return pool;
  }

  /**
   * Evaluates a candidate's submitted answer
   */
  static evaluateAnswer({ question, userAnswer, track }) {
    const rawAnswer = (userAnswer || "").trim();
    if (!rawAnswer || rawAnswer.length < 20) {
      return {
        score: 30,
        strengths: ["Attempted response"],
        improvements: ["Provide a comprehensive answer explaining your reasoning, architecture, and specific examples."],
        dimensionScores: {
          technicalAccuracy: 30,
          starStructure: 20,
          clarity: 40,
          confidence: 30
        },
        feedback: "Answer is too brief to demonstrate full proficiency. Aim for at least 3-4 structured paragraphs covering context, technical details, and results."
      };
    }

    const lower = rawAnswer.toLowerCase();

    // 1. Check for key terms
    const focusTerms = question.focusAreas || ["architecture", "performance", "metric", "result"];
    const foundTerms = focusTerms.filter(t => lower.includes(t.toLowerCase()));
    const termCoverage = focusTerms.length > 0 ? (foundTerms.length / focusTerms.length) : 0.8;

    // 2. Check for STAR structure indicators
    const starIndicators = ["situation", "task", "action", "result", "in my previous", "we achieved", "because", "benchmarks", "reduced", "increased"];
    const starHits = starIndicators.filter(si => lower.includes(si)).length;
    const starScore = Math.min(95, Math.max(45, 50 + (starHits * 8)));

    // 3. Technical Accuracy / Depth
    const wordCount = rawAnswer.split(/\s+/).length;
    let techScore = Math.min(95, Math.max(50, Math.round((termCoverage * 40) + (wordCount > 60 ? 40 : 25) + 15)));

    // 4. Clarity & Communication
    const clarityScore = wordCount >= 50 && wordCount <= 300 ? 92 : (wordCount < 50 ? 65 : 80);

    // 5. Impact & Metrics
    const hasMetric = /\b(\d+%|\$\d+|\d+x|\d+ ms|\d+ seconds|\d+ users)\b/i.test(rawAnswer);
    const confidenceScore = hasMetric ? 90 : 75;

    // Weighted Total Score
    const totalScore = Math.round((techScore * 0.40) + (starScore * 0.25) + (clarityScore * 0.20) + (confidenceScore * 0.15));

    // Construct Strengths & Improvement Areas
    const strengths = [];
    const improvements = [];

    if (foundTerms.length > 0) {
      strengths.push(`Addressed core technical concepts (${foundTerms.join(', ')}).`);
    }
    if (hasMetric) {
      strengths.push("Backed statements with concrete numbers and measurable performance indicators.");
    } else {
      improvements.push("Incorporate specific quantifiable metrics (e.g. latency reduced by X%, team size, dollar savings).");
    }

    if (starHits >= 3) {
      strengths.push("Well-structured response following a logical cause-and-effect narrative.");
    } else {
      improvements.push("Adopt the STAR method explicitly: clearly state the Situation, Task, Action, and Final Result.");
    }

    if (wordCount < 70) {
      improvements.push("Expand on technical trade-offs: explain alternative solutions considered and why they were rejected.");
    } else {
      strengths.push("Strong depth of explanation with sufficient technical context.");
    }

    return {
      score: totalScore,
      dimensionScores: {
        technicalAccuracy: techScore,
        starStructure: starScore,
        clarity: clarityScore,
        confidence: confidenceScore
      },
      strengths,
      improvements,
      feedback: `You scored ${totalScore}/100. ${strengths.join(' ')} ${improvements.join(' ')}`,
      modelAnswer: question.modelAnswer || "Review model architecture and standard benchmarks above."
    };
  }
}
