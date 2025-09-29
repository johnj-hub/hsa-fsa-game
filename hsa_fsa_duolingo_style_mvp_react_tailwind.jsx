import React, { useEffect, useMemo, useState } from "react";

// ----------------------------------------------
// HSA/FSA Duolingo-Style MVP — Single-file React
// TailwindCSS styling, no external UI libs required.
// ----------------------------------------------

// --- Mock Data: Lesson Map & Question Bank ---
const LESSONS = [
  {
    id: "l1",
    title: "HSA/FSA 101",
    subtitle: "Basics of eligibility & what they are",
    difficulty: "Beginner",
    color: "bg-emerald-500",
    questions: [
      { type: "mc", q: "What does HSA stand for?", choices: ["Health Savings Account","Health Services Arrangement","Hospital Savings Arrangement","Health Spending Agreement"], answer: 0, explain: "HSA = Health Savings Account. It's paired with a High Deductible Health Plan (HDHP)." },
      { type: "tf", q: "FSAs are 'use-it-or-lose-it' (with limited carryover or grace period in some plans).", answer: true, explain: "Most FSAs have use-it-or-lose-it rules, though some allow small carryover or a short grace period." },
      { type: "eligible", q: "Eligible or Not: Bandages", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Bandages are eligible medical supplies." },
      { type: "mc", q: "Who can open an HSA?", choices: ["Anyone with any health plan","Only people enrolled in an HDHP","Only people over age 30","Only through your employer"], answer: 1, explain: "You must be enrolled in a qualifying High Deductible Health Plan (HDHP)." },
      { type: "mc", q: "FSA contributions are typically…", choices: ["Pre-tax","After-tax with credit","Taxed twice","Not deductible"], answer: 0, explain: "FSAs use pre-tax payroll deductions, lowering taxable income." },
      { type: "tf", q: "You own your HSA even if you leave your employer.", answer: true, explain: "HSAs are owned by you (portable). FSAs are employer-based." },
      { type: "mc", q: "Which account allows investing the balance?", choices: ["HSA","FSA","Both","Neither"], answer: 0, explain: "HSAs can be invested once the cash threshold (if any) is met." },
      { type: "eligible", q: "Eligible or Not: OTC pain relievers", choices: ["Eligible","Not Eligible"], answer: 0, explain: "OTC meds are generally eligible (no Rx required post-CARES Act)." },
      { type: "eligible", q: "Eligible or Not: Toothpaste", choices: ["Eligible","Not Eligible"], answer: 1, explain: "General personal care like toothpaste is not eligible." },
      { type: "tf", q: "You can have both HSA and general-purpose FSA at the same time.", answer: false, explain: "General-purpose FSA disqualifies HSA eligibility; a limited-purpose FSA (dental/vision) can work." },
      { type: "mc", q: "Contribution timing: HSAs allow…", choices: ["Payroll-only","Anytime during the year up to tax filing","Only in January","Only via employer"], answer: 1, explain: "You can contribute up to the annual limit until the tax filing deadline." },
      { type: "tf", q: "HSA contributions reduce your taxable income.", answer: true, explain: "They are pre-tax (or tax-deductible if contributed directly)." },
      { type: "eligible", q: "Eligible or Not: Prenatal vitamins", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Prenatal vitamins are eligible." }
    ],
  },
  {
    id: "l2",
    title: "Smart Usage",
    subtitle: "Cards, reimbursements, deductibles",
    difficulty: "Intermediate",
    color: "bg-sky-500",
    questions: [
      { type: "mc", q: "Best practice when paying from personal funds and reimbursing later?", choices: ["No receipt needed","Keep an itemized receipt and proof of payment","Only keep bank statement","Selfie in the pharmacy aisle"], answer: 1, explain: "Always keep itemized receipts and proof of payment for substantiation." },
      { type: "eligible", q: "Eligible or Not: Sunscreen SPF 30", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Sunscreen (SPF 15+) is typically eligible under HSA/FSA." },
      { type: "tf", q: "You can contribute to an HSA even if you're on Medicare.", answer: false, explain: "Once enrolled in Medicare, you can no longer contribute to an HSA (but you can still spend the balance)." },
      { type: "mc", q: "What happens if you spend FSA dollars on non-eligible items?", choices: ["Nothing","You may need to repay and/or face taxes/penalties","You get bonus points","It converts to HSA"], answer: 1, explain: "Non-eligible spending can trigger repayment or tax/penalty exposure." },
      { type: "eligible", q: "Eligible or Not: First-aid kit", choices: ["Eligible","Not Eligible"], answer: 0, explain: "First-aid supplies are eligible." },
      { type: "mc", q: "Deductible means…", choices: ["The amount your plan pays before you pay","The amount you pay before insurance starts paying","Your monthly premium","Tax you owe"], answer: 1, explain: "Deductible is the upfront amount you pay before insurance cost-sharing begins." },
      { type: "mc", q: "Limited-purpose FSA covers…", choices: ["Dental & vision","Gym memberships","All medical","None"], answer: 0, explain: "LPFSA is compatible with HSA and covers dental/vision (and sometimes preventive)." },
      { type: "tf", q: "Bank statements alone are enough documentation for reimbursement.", answer: false, explain: "You need itemized receipt showing date, provider, service, and amount; proof of payment is separate." },
      { type: "eligible", q: "Eligible or Not: Pregnancy tests", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Eligible OTC item." },
      { type: "mc", q: "When reimbursing later, which dates must match?", choices: ["Receipt date and service date","Receipt date and your birthday","Service date and tax filing date","None"], answer: 0, explain: "Service date (or purchase date for supplies) must be within HSA eligibility period." },
      { type: "tf", q: "You can reimburse an old qualified medical expense from your HSA if it occurred after your HSA was opened and you kept the receipt.", answer: true, explain: "Yes, provided expense occurred after HSA establishment date and you have documentation." },
      { type: "eligible", q: "Eligible or Not: Contact lens solution", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Eligible for eye care." },
      { type: "mc", q: "Coinsurance is…", choices: ["A fixed dollar copay","A percent you pay after deductible","Your premium subsidy","Employer bonus"], answer: 1, explain: "Coinsurance is percentage cost-sharing after meeting deductible." }
    ],
  },
  {
    id: "l3",
    title: "Optimization Tactics",
    subtitle: "Receipts, LMNs, investing",
    difficulty: "Advanced",
    color: "bg-violet-500",
    questions: [
      { type: "tf", q: "With HSAs, you can invest funds and reimburse yourself years later, tax-free, if you saved the receipts.", answer: true, explain: "Yes—allow funds to grow, then reimburse later with saved receipts." },
      { type: "eligible", q: "Eligible or Not (w/ LMN): Massage therapy for chronic back pain", choices: ["Eligible with LMN","Not Eligible"], answer: 0, explain: "With a Letter of Medical Necessity (LMN), certain services like massage may be eligible." },
      { type: "mc", q: "What 3 documents should you keep for an audit-proof reimbursement?", choices: ["Selfie, calendar note, coupon","Itemized receipt, proof of payment, LMN (if needed)","Doctor selfie, Yelp review, invoice","Text message to friend, invoice, GPS log"], answer: 1, explain: "Keep itemized receipt, proof of payment, and LMN when required." },
      { type: "mc", q: "Which has the 'triple tax advantage'?", choices: ["FSA","HSA","401(k)","Roth IRA"], answer: 1, explain: "HSA: pre-tax contributions, tax-free growth, and tax-free qualified spending." },
      { type: "mc", q: "Unreimbursed receipts saved today allow you to…", choices: ["Pay yourself tax-free later and then use that cash for anything","Only donate them","They expire next month","Use them to get airline miles"], answer: 0, explain: "Reimburse later tax-free; once you transfer the funds to yourself, that cash is yours to use." },
      { type: "tf", q: "If you invest HSA funds, you must reimburse immediately.", answer: false, explain: "You can delay reimbursement to maximize invested growth." },
      { type: "eligible", q: "Eligible or Not (w/ LMN): Gym membership for obesity treatment", choices: ["Eligible with LMN","Not Eligible"], answer: 0, explain: "With physician LMN specifying medical necessity, gym fees can qualify." },
      { type: "mc", q: "Where should you store documentation?", choices: ["Only in your wallet","A searchable cloud folder with backups","Under your mattress","No need to store"], answer: 1, explain: "Keep organized digital copies with backups for future reimbursements." },
      { type: "mc", q: "HSA investing threshold means…", choices: ["Minimum cash before you can invest","Maximum you can invest","Your income limit","Your credit score"], answer: 0, explain: "Some custodians require a minimum cash balance before enabling investing." },
      { type: "eligible", q: "Eligible or Not: Thermometer", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Eligible medical device." },
      { type: "tf", q: "You can reimburse qualified expenses for your spouse and dependents from your HSA.", answer: true, explain: "Yes, even if they are on a different plan, provided you are HSA-eligible and it's a qualified expense." },
      { type: "mc", q: "If your HSA was opened on 7/1/2024, which receipt is eligible for later reimbursement?", choices: ["6/15/2024","6/30/2024","7/2/2024","All of the above"], answer: 2, explain: "Only expenses incurred after HSA establishment (7/1/2024) qualify for reimbursement." },
      { type: "eligible", q: "Eligible or Not (w/ LMN): Nutritional counseling for diabetes", choices: ["Eligible with LMN","Not Eligible"], answer: 0, explain: "LMN can make it eligible when treating a specific diagnosis." }
    ],
  },
  {
    id: "l4",
    title: "Tax Strategy Ninja",
    subtitle: "Retirement & complex timing",
    difficulty: "Expert",
    color: "bg-amber-500",
    questions: [
      { type: "mc", q: "At age 65+, HSA funds used for non-medical expenses are…", choices: ["Still tax-free","Taxed like traditional IRA withdrawals (no penalty)","Penalized 20%","Confiscated"], answer: 1, explain: "After 65, non-medical HSA withdrawals are taxed as income but no 20% penalty." },
      { type: "tf", q: "You can continue contributing to an HSA after you enroll in Medicare if you are still working.", answer: false, explain: "Enrollment in Medicare disqualifies you from making new HSA contributions." },
      { type: "eligible", q: "Eligible or Not: Gym membership without LMN", choices: ["Eligible","Not Eligible"], answer: 1, explain: "Generally not eligible unless specifically prescribed and supported by LMN." },
      { type: "mc", q: "Which timing strategy can maximize tax-free growth?", choices: ["Immediate reimbursement of every small expense","Save receipts and reimburse later while funds grow","Never spend HSA","Convert to FSA"], answer: 1, explain: "Delaying reimbursement lets invested HSA balances grow tax-free over time." },
      { type: "mc", q: "If you lose your receipt, what happens?", choices: ["It's fine—bank statement is enough","Expense may not be reimbursable","You can guess the amount","Make up a new receipt"], answer: 1, explain: "You generally need proper documentation to reimburse." },
      { type: "tf", q: "You can reimburse an expense from 2019 if your HSA was opened in 2020.", answer: false, explain: "Expense has to be after the HSA establishment date." },
      { type: "mc", q: "Using unreimbursed receipts years later effectively lets you…", choices: ["Create a tax-free emergency fund","Avoid keeping records altogether","Deduct it twice","Bypass contribution limits"], answer: 0, explain: "Saving receipts creates optionality—a tax-free source later when you reimburse." },
      { type: "eligible", q: "Eligible or Not: LASIK surgery", choices: ["Eligible","Not Eligible"], answer: 0, explain: "LASIK is an eligible medical expense." },
      { type: "mc", q: "Which is true about FSA grace period/carryover?", choices: ["All FSAs carry over fully","Some FSAs allow limited carryover or a short grace period","FSAs never allow any flexibility","FSA funds become HSA funds"], answer: 1, explain: "Plan-specific: either small carryover or grace period, not both." },
      { type: "tf", q: "HSA contributions after-tax are still deductible on your tax return.", answer: true, explain: "Direct HSA contributions are above-the-line deductions." },
      { type: "mc", q: "If you reimburse $2,000 from your HSA today using old receipts, what can you do with that $2,000?", choices: ["Must spend on medical only","Anything—you've already substantiated the medical expense","Must return to HSA","Donate only"], answer: 1, explain: "Once reimbursed tax-free, it's your cash to use for any purpose." },
      { type: "eligible", q: "Eligible or Not: Breast pump and supplies", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Eligible per IRS guidance." },
      { type: "mc", q: "What audit red flag should you avoid?", choices: ["Over-documenting","Claiming cosmetic procedures without medical necessity","Keeping PDFs","Backing up to cloud"], answer: 1, explain: "Cosmetic procedures are generally not eligible unless medically necessary (rare)." }
    ],
  },
  {
    id: "l5",
    title: "Simulation Lab",
    subtitle: "Invest vs Spend + receipt strategies",
    difficulty: "Expert",
    color: "bg-fuchsia-500",
    questions: [
      { type: "mc", q: "At a 9% annual return, $1,000 left invested for 10 years grows to roughly…", choices: ["$1,090","$1,900","$2,367","$3,800"], answer: 2, explain: "FV = 1000*(1.09^10) ≈ $2,367." },
      { type: "tf", q: "Delaying reimbursement means you must eventually reimburse the exact original amount, not the grown value.", answer: true, explain: "You reimburse the expense amount; the portfolio keeps any growth." },
      { type: "mc", q: "If you save a $500 receipt and reimburse in 8 years at 9% growth, roughly how much more stays invested compared to reimbursing today?", choices: ["$0","$250","$500 grows to ~$999, so you kept growth ~$499","$1,500"], answer: 2, explain: "$500*(1.09^8) ≈ $999; difference vs reimbursing today is the growth kept invested." },
      { type: "eligible", q: "Eligible or Not: Acupuncture (with LMN when required)", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Often eligible; some plans may want LMN for certain indications." },
      { type: "mc", q: "Which tactic best uses unreimbursed receipts for flexibility?", choices: ["Keep no records","Store digitized receipts in folders by year and provider","Only save totals","Handwrite amounts later"], answer: 1, explain: "Organized digital storage maximizes your ability to reimburse later." },
      { type: "tf", q: "You can use old unreimbursed receipts to fund a future large purchase by reimbursing tax-free then using the cash.", answer: true, explain: "Yes—reimburse past qualified expenses and then use the reimbursed cash for any purpose." },
      { type: "mc", q: "If your marginal tax rate is 30% and you spend $1,000 from taxable cash vs HSA, your pre-tax earnings needed are…", choices: ["$1,000 either way","$1,429 from taxable cash vs $1,000 via HSA","$700 from taxable cash","$1,100 via HSA"], answer: 1, explain: "To net $1,000 after 30% tax, you must earn ~$1,429. HSA dollars are pre-tax." },
      { type: "eligible", q: "Eligible or Not (w/ LMN): Physical therapy for sports injury", choices: ["Eligible","Not Eligible"], answer: 0, explain: "PT is an eligible medical expense; LMN standard if required by plan documentation." },
      { type: "mc", q: "Which scenario protects HSA growth the most?", choices: ["Reimburse every expense immediately","Batch reimburse once per year","Save receipts for many years and reimburse strategically","Never reimburse even with receipts"], answer: 2, explain: "Delaying reimbursement preserves invested growth (assuming you manage documentation)." },
      { type: "tf", q: "Using unreimbursed receipts later is illegal.", answer: false, explain: "Permitted if expenses were qualified, after HSA opening, and documented." },
      { type: "eligible", q: "Eligible or Not: Dermatologist visit copay", choices: ["Eligible","Not Eligible"], answer: 0, explain: "Copays are qualified medical expenses." },
      { type: "mc", q: "If you saved $3,000 of receipts and your HSA portfolio doubled, reimbursing now gives you…", choices: ["$3,000 tax-free cash","$6,000 tax-free cash","Only the gains","Nothing"], answer: 0, explain: "You reimburse the documented expense amount ($3,000). Your remaining HSA keeps the investment gains." },
      { type: "tf", q: "FSAs allow unlimited receipt carryforward like HSAs.", answer: false, explain: "FSAs are plan-year bound with limited carryover/grace rules—no unlimited saving strategy." }
    ],
  },
];

// --- Helpers ---
const dailyGoalXP = 30; // simple daily goal
const XP_PER_QUESTION = 10;
const COINS_PER_LESSON = 25;
const STREAK_KEY = "hsa_game_streak";
const STREAK_DATE_KEY = "hsa_game_streak_lastDate";
const STATE_KEY = "hsa_game_state_v1";

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function isConsecutiveDay(prevISO, currISO) {
  const prev = new Date(prevISO);
  const curr = new Date(currISO);
  const diff = (curr - prev) / (1000 * 60 * 60 * 24);
  return diff > 0 && diff <= 2; // allows 1 day gap in local time nuances
}

// --- Basic Reward Logic ---
const initialState = {
  xp: 0,
  coins: 0,
  completed: {}, // lessonId -> true
  badges: [], // strings
  lastPlayISO: null,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? JSON.parse(raw) : initialState;
  } catch {
    return initialState;
  }
}

function saveState(s) {
  localStorage.setItem(STATE_KEY, JSON.stringify(s));
}

function usePersistentState() {
  const [state, setState] = useState(initialState);
  useEffect(() => {
    setState(loadState());
  }, []);
  useEffect(() => {
    saveState(state);
  }, [state]);
  return [state, setState];
}

// --- Dev Tests ---
function runTests() {
  const errors = [];
  // Unique lesson IDs
  const ids = new Set();
  LESSONS.forEach((lesson, li) => {
    if (ids.has(lesson.id)) errors.push(`Duplicate lesson id: ${lesson.id}`);
    ids.add(lesson.id);
    if (!Array.isArray(lesson.questions) || lesson.questions.length === 0) {
      errors.push(`Lesson ${lesson.id} has no questions`);
    }
    lesson.questions.forEach((q, qi) => {
      if (!q.type || !q.q) errors.push(`Lesson ${lesson.id} Q${qi} missing type or question text`);
      if (q.type === "mc" || q.type === "eligible") {
        if (!Array.isArray(q.choices) || q.choices.length < 2) {
          errors.push(`Lesson ${lesson.id} Q${qi} needs at least 2 choices`);
        }
        if (typeof q.answer !== "number" || q.answer < 0 || q.answer >= q.choices.length) {
          errors.push(`Lesson ${lesson.id} Q${qi} has invalid answer index`);
        }
      } else if (q.type === "tf") {
        if (typeof q.answer !== "boolean") errors.push(`Lesson ${lesson.id} Q${qi} (TF) requires boolean answer`);
      } else {
        errors.push(`Lesson ${lesson.id} Q${qi} has unknown type: ${q.type}`);
      }
    });
  });
  const total = LESSONS.reduce((s, l) => s + l.questions.length, 0);
  if (total < 65) errors.push(`Expected at least 65 questions, got ${total}`);
  return { errors, total };
}

// --- Core App ---
export default function App() {
  const [state, setState] = usePersistentState();
  const [view, setView] = useState("home"); // home | lesson | rewards | leaderboard | profile | simulator
  const [activeLesson, setActiveLesson] = useState(null);
  const [dailyXP, setDailyXP] = useState(0);
  const [streak, setStreak] = useState(0);
  const [{ errors: testErrors, total: testCount }, setTestResults] = useState({ errors: [], total: 0 });

  // Dev tests on mount
  useEffect(() => {
    setTestResults(runTests());
  }, []);

  // Load streak on mount
  useEffect(() => {
    const last = localStorage.getItem(STREAK_DATE_KEY);
    const sRaw = localStorage.getItem(STREAK_KEY);
    const curr = todayISO();
    const base = sRaw ? parseInt(sRaw, 10) : 0;

    if (!last) {
      localStorage.setItem(STREAK_DATE_KEY, curr);
      localStorage.setItem(STREAK_KEY, String(base));
      setStreak(base);
      return;
    }

    if (last === curr) {
      setStreak(base);
      return;
    }

    if (isConsecutiveDay(last, curr)) {
      const next = base + 1;
      localStorage.setItem(STREAK_KEY, String(next));
      localStorage.setItem(STREAK_DATE_KEY, curr);
      setStreak(next);
    } else {
      localStorage.setItem(STREAK_KEY, "1");
      localStorage.setItem(STREAK_DATE_KEY, curr);
      setStreak(1);
    }
  }, []);

  // Track daily XP (session-based for simplicity)
  useEffect(() => {
    const today = todayISO();
    if (state.lastPlayISO === today) {
      // session XP only for MVP
    }
  }, [state.lastPlayISO]);

  const progressPct = useMemo(() => {
    const pct = Math.min(100, Math.round((dailyXP / dailyGoalXP) * 100));
    return pct;
  }, [dailyXP]);

  function startLesson(l) {
    setActiveLesson(l);
    setView("lesson");
  }

  function awardForLesson(correctCount) {
    const gainedXP = correctCount * XP_PER_QUESTION;
    const coins = COINS_PER_LESSON;
    const today = todayISO();

    const newState = {
      ...state,
      xp: state.xp + gainedXP,
      coins: state.coins + coins,
      lastPlayISO: today,
      completed: { ...state.completed, [activeLesson.id]: true },
    };

    // badge logic
    const badges = new Set(newState.badges);
    if (Object.keys(newState.completed).length >= 1) badges.add("Beginner Saver");
    if (newState.xp >= 100) badges.add("Receipt Collector");
    if (newState.xp >= 250) badges.add("Tax-Free Pro");
    if (newState.xp >= 500) badges.add("Optimization Ninja");
    newState.badges = Array.from(badges);

    setState(newState);
    setDailyXP((x) => x + gainedXP);
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <TopBar
        onNav={setView}
        xp={state.xp}
        coins={state.coins}
        streak={streak}
        dailyPct={progressPct}
      />

      {testErrors.length > 0 && (
        <DevTestBanner errors={testErrors} count={testCount} />
      )}

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6">
        {view === "home" && (
          <HomeView
            state={state}
            onStart={startLesson}
            onOpenSimulator={() => setView("simulator")}
          />
        )}
        {view === "lesson" && activeLesson && (
          <LessonView
            lesson={activeLesson}
            onDone={(correct) => {
              awardForLesson(correct);
              setActiveLesson(null);
              setView("rewards");
            }}
          />
        )}
        {view === "rewards" && (
          <RewardsView
            badges={state.badges}
            coins={state.coins}
            onContinue={() => setView("home")}
          />
        )}
        {view === "leaderboard" && <LeaderboardView onBack={() => setView("home")} />}
        {view === "profile" && (
          <ProfileView
            state={state}
            dailyXP={dailyXP}
            dailyGoalXP={dailyGoalXP}
            onBack={() => setView("home")} />
        )}
        {view === "simulator" && (
          <SimulatorView onBack={() => setView("home")} />
        )}
      </main>

      <BottomNav current={view} onNav={(v) => {
        if (v === 'simulator') {
          setView('simulator');
        } else {
          setView(v);
        }
      }} />
    </div>
  );
}

// --- Dev Test Banner ---
function DevTestBanner({ errors, count }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-3">
      <div className="rounded-xl border border-rose-700 bg-rose-900/30 p-3 text-rose-100">
        <div className="mb-1 font-semibold">⚠️ Dev tests found {errors.length} issue(s). Total questions: {count}.</div>
        <ul className="list-disc pl-5 text-sm">
          {errors.slice(0, 5).map((e, i) => (
            <li key={i}>{e}</li>
          ))}
          {errors.length > 5 && <li>…and {errors.length - 5} more</li>}
        </ul>
      </div>
    </div>
  );
}

// --- Top Bar ---
function TopBar({ onNav, xp, coins, streak, dailyPct }) {
  return (
    <header className="w-full sticky top-0 z-20 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <button
          onClick={() => onNav("home")}
          className="flex items-center gap-2 rounded-xl bg-emerald-600/10 px-3 py-2 text-emerald-300 hover:bg-emerald-600/20"
        >
          <span className="text-xl">🥇</span>
          <span className="font-semibold">Health Dollars</span>
        </button>

        <div className="flex items-center gap-3 text-sm">
          <div className="hidden items-center gap-1 sm:flex">
            <span className="text-neutral-400">Daily</span>
            <div className="h-2 w-28 overflow-hidden rounded bg-neutral-800">
              <div
                className="h-2 bg-emerald-500 transition-all"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>
          <Chip icon="🔥" label={`${streak}d`} />
          <Chip icon="⭐" label={`${xp} XP`} />
          <Chip icon="🪙" label={`${coins}`} />
        </div>
      </div>
    </header>
  );
}

function Chip({ icon, label }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-neutral-800 px-3 py-1">
      <span>{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  );
}

// --- Home View ---
function HomeView({ state, onStart, onOpenSimulator }) {
  return (
    <section>
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Level up your Health Dollars</h1>
      <p className="mb-6 text-neutral-400">Short daily lessons. Real-world savings. Become an HSA/FSA master.</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LESSONS.map((l, idx) => {
          const locked = idx > 0 && !state.completed[LESSONS[idx - 1].id];
          const done = !!state.completed[l.id];
          return (
            <LessonCard key={l.id} lesson={l} locked={locked} done={done} onStart={() => onStart(l)} />
          );
        })}
        <SimulatorCard onOpen={onOpenSimulator} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <GoalCard />
        <TipsCard />
        <CTAReferralCard />
      </div>
    </section>
  );
}

function LessonCard({ lesson, locked, done, onStart }) {
  return (
    <div className={`relative rounded-2xl border border-neutral-800 bg-neutral-900 p-4 ${locked ? "opacity-50" : ""}`}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-10 w-10 rounded-xl ${lesson.color} grid place-items-center text-xl`}>🎯</div>
          <div>
            <div className="font-semibold">{lesson.title}</div>
            <div className="text-xs text-neutral-400">{lesson.subtitle}</div>
          </div>
        </div>
        <span className="rounded-full bg-neutral-800 px-2 py-1 text-xs text-neutral-300">{lesson.difficulty}</span>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          {done ? <span>✅ Completed</span> : locked ? <span>🔒 Complete prior lesson</span> : <span>🕒 ~3–4 min</span>}
        </div>
        <button
          disabled={locked}
          onClick={onStart}
          className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${locked ? "bg-neutral-800 text-neutral-500" : "bg-emerald-500 text-neutral-900 hover:bg-emerald-400"}`}
        >
          {done ? "Review" : "Start"}
        </button>
      </div>
    </div>
  );
}

function GoalCard() {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
      <div className="mb-2 flex items-center gap-2 text-lg font-semibold">🏁 Daily Goal</div>
      <p className="text-sm text-neutral-400">Hit {dailyGoalXP} XP today to keep your streak alive and unlock a tip.</p>
      <ul className="mt-3 list-disc pl-5 text-sm text-neutral-300">
        <li>Complete any 1 lesson</li>
        <li>Perfect score = bonus coins</li>
      </ul>
    </div>
  );
}

function TipsCard() {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
      <div className="mb-2 flex items-center gap-2 text-lg font-semibold">💡 Pro Tip</div>
      <p className="text-sm text-neutral-300">Save itemized receipts + proof of payment. If a service needs a doctor’s sign-off, store the LMN with the receipt.</p>
    </div>
  );
}

function CTAReferralCard() {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
      <div className="mb-2 flex items-center gap-2 text-lg font-semibold">👯 Invite & Earn</div>
      <p className="text-sm text-neutral-300">Invite friends or coworkers—earn 50 bonus coins when they complete their first lesson.</p>
      <button className="mt-3 rounded-xl bg-sky-500 px-3 py-2 text-sm font-semibold text-neutral-900 hover:bg-sky-400">Copy invite link</button>
    </div>
  );
}

function SimulatorCard({ onOpen }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-lg font-semibold"><span>📈</span> Invest vs Spend Simulator</div>
      </div>
      <p className="text-sm text-neutral-300">See how delaying reimbursement at a 9% return can grow your HSA—then try scenarios.</p>
      <button onClick={onOpen} className="mt-3 rounded-xl bg-fuchsia-500 px-3 py-2 text-sm font-semibold text-neutral-900 hover:bg-fuchsia-400">Open Simulator</button>
    </div>
  );
}

// --- Lesson/Quiz View ---
function LessonView({ lesson, onDone }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]); // store indices/booleans
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const q = lesson.questions[idx];

  function submit() {
    if (revealed) {
      // next
      if (idx < lesson.questions.length - 1) {
        setIdx(idx + 1);
        setSelected(null);
        setRevealed(false);
      } else {
        const correctCount = lesson.questions.reduce((acc, qq, i) => {
          const ans = answers[i];
          if (qq.type === "tf") {
            return acc + (ans === qq.answer ? 1 : 0);
          } else {
            return acc + (ans === qq.answer ? 1 : 0);
          }
        }, 0);
        onDone(correctCount);
      }
      return;
    }

    if (selected === null) return;

    const correct = q.type === "tf" ? selected === q.answer : selected === q.answer;
    setAnswers((a) => {
      const copy = [...a];
      copy[idx] = selected;
      return copy;
    });
    setRevealed(true);
  }

  const total = lesson.questions.length;
  const pct = Math.round(((idx) / total) * 100);

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-10 w-10 rounded-xl ${lesson.color} grid place-items-center text-xl`}>🎯</div>
          <div>
            <div className="font-semibold">{lesson.title}</div>
            <div className="text-xs text-neutral-400">{lesson.subtitle}</div>
          </div>
        </div>
        <span className="rounded-full bg-neutral-800 px-2 py-1 text-xs text-neutral-300">{lesson.difficulty}</span>
      </div>

      <div className="mb-4 h-2 w-full overflow-hidden rounded bg-neutral-800">
        <div className="h-2 bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>

      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
        <div className="mb-4 text-lg font-semibold">{q.q}</div>

        {q.type === "tf" && (
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((opt, i) => (
              <OptionButton
                key={String(opt)}
                label={opt ? "True" : "False"}
                active={selected === opt}
                correct={revealed && opt === q.answer}
                wrong={revealed && selected === opt && opt !== q.answer}
                disabled={revealed}
                onClick={() => setSelected(opt)}
              />
            ))}
          </div>
        )}

        {(q.type === "mc" || q.type === "eligible") && (
          <div className="grid grid-cols-1 gap-3">
            {q.choices.map((c, i) => (
              <OptionButton
                key={i}
                label={c}
                active={selected === i}
                correct={revealed && i === q.answer}
                wrong={revealed && selected === i && i !== q.answer}
                disabled={revealed}
                onClick={() => setSelected(i)}
              />
            ))}
          </div>
        )}

        {revealed && (
          <div className="mt-4 rounded-xl bg-neutral-800/60 p-3 text-sm text-neutral-200">
            <span className="mr-2">{(selected === q.answer || (q.type === "tf" && selected === q.answer)) ? "✅ Correct." : "❌ Not quite."}</span>
            {q.explain}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between">
          <span className="text-xs text-neutral-400">Question {idx + 1} / {total}</span>
          <button
            onClick={submit}
            className={`rounded-xl px-4 py-2 text-sm font-semibold text-neutral-900 ${revealed ? "bg-emerald-500 hover:bg-emerald-400" : selected === null ? "bg-neutral-800 text-neutral-500" : "bg-sky-500 hover:bg-sky-400"}`}
            disabled={!revealed && selected === null}
          >
            {idx < total - 1 ? (revealed ? "Next" : "Check") : (revealed ? "Finish" : "Check")}
          </button>
        </div>
      </div>
    </section>
  );
}

function OptionButton({ label, active, correct, wrong, disabled, onClick }) {
  const base = "w-full rounded-xl border px-3 py-3 text-left text-sm transition";
  const style = disabled
    ? correct
      ? "border-emerald-600 bg-emerald-600/15"
      : wrong
        ? "border-rose-600 bg-rose-600/15"
        : active
          ? "border-neutral-700 bg-neutral-800"
          : "border-neutral-800 bg-neutral-900"
    : active
      ? "border-sky-500 bg-sky-500/15 hover:bg-sky-500/25"
      : "border-neutral-800 bg-neutral-900 hover:bg-neutral-800";

  return (
    <button className={`${base} ${style}`} onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}

// --- Rewards View ---
function RewardsView({ badges, coins, onContinue }) {
  return (
    <section className="mx-auto max-w-2xl text-center">
      <div className="mb-3 text-2xl font-bold">Nice work! 🎉</div>
      <p className="text-neutral-300">You earned coins and progress. Keep going to unlock more badges.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {badges.length === 0 && (
          <div className="col-span-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-4 text-neutral-400">No badges yet—complete a lesson!</div>
        )}
        {badges.map((b, i) => (
          <div key={i} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
            <div className="text-3xl">🏅</div>
            <div className="mt-2 text-sm font-semibold">{b}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <div className="rounded-full bg-neutral-800 px-4 py-2 text-sm">🪙 Coins: <span className="font-semibold">{coins}</span></div>
        <button onClick={onContinue} className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-emerald-400">Continue</button>
      </div>
    </section>
  );
}

// --- Leaderboard View ---
function LeaderboardView({ onBack }) {
  const demo = [
    { name: "You", xp: 240, streak: 3 },
    { name: "Alex", xp: 190, streak: 5 },
    { name: "Sam", xp: 160, streak: 2 },
    { name: "Riley", xp: 120, streak: 1 },
  ];
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Leaderboard</h2>
        <button onClick={onBack} className="rounded-xl bg-neutral-800 px-3 py-1 text-sm">Back</button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-neutral-800">
        <table className="w-full text-sm">
          <thead className="bg-neutral-900/70">
            <tr className="text-left text-neutral-300">
              <th className="p-3">Rank</th>
              <th className="p-3">Player</th>
              <th className="p-3">XP</th>
              <th className="p-3">Streak</th>
            </tr>
          </thead>
          <tbody>
            {demo.map((row, i) => (
              <tr key={i} className="border-t border-neutral-800">
                <td className="p-3">{i + 1}</td>
                <td className="p-3">{row.name}</td>
                <td className="p-3">{row.xp}</td>
                <td className="p-3">{row.streak}d 🔥</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// --- Profile View ---
function ProfileView({ state, dailyXP, dailyGoalXP, onBack }) {
  const pct = Math.min(100, Math.round((dailyXP / dailyGoalXP) * 100));
  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Profile</h2>
        <button onClick={onBack} className="rounded-xl bg-neutral-800 px-3 py-1 text-sm">Back</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <div className="mb-2 text-sm text-neutral-400">Total XP</div>
          <div className="text-2xl font-bold">{state.xp}</div>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <div className="mb-2 text-sm text-neutral-400">Coins</div>
          <div className="text-2xl font-bold">{state.coins}</div>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 sm:col-span-2">
          <div className="mb-2 text-sm text-neutral-400">Daily Goal Progress</div>
          <div className="h-2 w-full overflow-hidden rounded bg-neutral-800">
            <div className="h-2 bg-emerald-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <div className="mb-2 text-sm text-neutral-400">Completed Lessons</div>
          <div className="text-2xl font-bold">{Object.keys(state.completed).length}</div>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <div className="mb-2 text-sm text-neutral-400">Badges Earned</div>
          <div className="text-2xl font-bold">{state.badges.length}</div>
        </div>
      </div>
    </section>
  );
}

// --- Simulator View ---
function SimulatorView({ onBack }) {
  const [amount, setAmount] = useState(1000);
  const [years, setYears] = useState(10);
  const [returnRate, setReturnRate] = useState(9);
  const [reimburseNow, setReimburseNow] = useState(false);

  const futureValue = useMemo(() => {
    if (reimburseNow) return amount;
    return Math.round(amount * Math.pow(1 + returnRate / 100, years));
  }, [amount, years, returnRate, reimburseNow]);

  const growth = futureValue - amount;

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">HSA Investment Simulator</h2>
        <button onClick={onBack} className="rounded-xl bg-neutral-800 px-3 py-1 text-sm">Back</button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <h3 className="mb-4 text-lg font-semibold">Scenario Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Medical Expense Amount ($)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-800 px-3 py-2 text-neutral-100"
              />
            </div>
            
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Years to Invest</label>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-800 px-3 py-2 text-neutral-100"
              />
            </div>
            
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Annual Return Rate (%)</label>
              <input
                type="number"
                value={returnRate}
                onChange={(e) => setReturnRate(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-800 px-3 py-2 text-neutral-100"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
          <h3 className="mb-4 text-lg font-semibold">Results</h3>
          
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-600/10 border border-emerald-600/20 p-4">
              <div className="text-sm text-emerald-300 mb-1">Final HSA Value</div>
              <div className="text-2xl font-bold text-emerald-300">${futureValue.toLocaleString()}</div>
            </div>
            
            <div className="rounded-xl bg-sky-600/10 border border-sky-600/20 p-4">
              <div className="text-sm text-sky-300 mb-1">Tax-Free Growth</div>
              <div className="text-xl font-bold text-sky-300">${growth.toLocaleString()}</div>
            </div>
            
            <div className="text-sm text-neutral-400">
              {reimburseNow ? (
                <p>You reimburse immediately and get ${amount.toLocaleString()} cash.</p>
              ) : (
                <p>By delaying reimbursement, your HSA grows to ${futureValue.toLocaleString()} while you keep the ${amount.toLocaleString()} receipt for future use.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
        <h3 className="mb-4 text-lg font-semibold">Strategy Tips</h3>
        <ul className="space-y-2 text-sm text-neutral-300">
          <li>• Save itemized receipts with proof of payment</li>
          <li>• Store receipts digitally with backups</li>
          <li>• Only reimburse when you need the cash</li>
          <li>• Keep receipts organized by year and provider</li>
        </ul>
      </div>
    </section>
  );
}

// --- Bottom Navigation ---
function BottomNav({ current, onNav }) {
  const navItems = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "leaderboard", icon: "🏆", label: "Leaderboard" },
    { id: "profile", icon: "👤", label: "Profile" },
    { id: "simulator", icon: "📈", label: "Simulator" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-neutral-800 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-around px-4 py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNav(item.id)}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs transition ${
              current === item.id
                ? "bg-emerald-600/20 text-emerald-300"
                : "text-neutral-400 hover:text-neutral-200"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}