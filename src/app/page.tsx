"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import formulaRows from "@/data/formulas.json";
import { getSupabaseClient } from "@/lib/supabase";

type Formula = (typeof formulaRows)[number];
type SubjectFilter = "all" | "math" | "units" | "favorites";
type GradeFilter = number | "all";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return fallback;
}

const questions = [
  {
    grade: 4,
    question: "Тал нь 5 см квадратын талбай хэд вэ?",
    options: ["20 см²", "25 см²", "10 см²", "15 см²"],
    answer: 1,
    explanation: "Квадратын талбай S = a². Тэгэхээр 5² = 25 см².",
  },
  {
    grade: 5,
    question: "3/4 + 1/4 хэд вэ?",
    options: ["1", "4/8", "3/16", "1/2"],
    answer: 0,
    explanation: "Ижил хуваарьтай тул 3/4 + 1/4 = 4/4 = 1.",
  },
  {
    grade: 7,
    question: "Гурвалжны дотоод өнцгүүдийн нийлбэр хэд вэ?",
    options: ["90°", "180°", "360°", "270°"],
    answer: 1,
    explanation: "Гурвалжны дотоод өнцгүүдийн нийлбэр 180°.",
  },
  {
    grade: 8,
    question: "x² − 5x + 6 = 0 тэгшитгэлийн шийд аль вэ?",
    options: ["2 ба 3", "−2 ба −3", "1 ба 6", "5 ба 6"],
    answer: 0,
    explanation: "x² − 5x + 6 = (x − 2)(x − 3), тиймээс x = 2 эсвэл 3.",
  },
  {
    grade: 10,
    question: "sin²α + cos²α хэдтэй тэнцүү вэ?",
    options: ["0", "1", "2", "sin 2α"],
    answer: 1,
    explanation: "Энэ бол тригонометрийн үндсэн ижилсэл: sin²α + cos²α = 1.",
  },
  {
    grade: 11,
    question: "(x³)′ уламжлал хэд вэ?",
    options: ["3x²", "x²", "3x", "x⁴/4"],
    answer: 0,
    explanation: "(xⁿ)′ = nxⁿ⁻¹ тул (x³)′ = 3x².",
  },
];

function FormulaExpression({ expression }: { expression: string }) {
  const parts = expression
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .split(
      /(\^\{[^}]*\}|\^(?:−?\d+|[a-zA-Zα-ω])|_\{[^}]*\}|_(?:\d+|[a-zA-Zα-ω])|√\[[^\]]*\]|\{[^{}|]*\|[^{}]*\})/g,
    )
    .filter(Boolean);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("^{")) {
          return <sup key={index}>{part.slice(2, -1)}</sup>;
        }
        if (part.startsWith("^")) {
          return <sup key={index}>{part.slice(1)}</sup>;
        }
        if (part.startsWith("_{")) {
          return <sub key={index}>{part.slice(2, -1)}</sub>;
        }
        if (part.startsWith("_")) {
          return <sub key={index}>{part.slice(1)}</sub>;
        }
        if (part.startsWith("√[")) {
          return (
            <span className="radical" key={index}>
              √<span><FormulaExpression expression={part.slice(2, -1)} /></span>
            </span>
          );
        }
        if (part.startsWith("{") && part.endsWith("}")) {
          const [numerator, denominator] = part.slice(1, -1).split("|");
          return (
            <span className="fraction" key={index}>
              <span><FormulaExpression expression={numerator} /></span>
              <span><FormulaExpression expression={denominator} /></span>
            </span>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function QuadraticSolver() {
  const [coefficients, setCoefficients] = useState({ a: "1", b: "-5", c: "6" });
  const [result, setResult] = useState<string[]>([]);

  function solve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const a = Number(coefficients.a);
    const b = Number(coefficients.b);
    const c = Number(coefficients.c);

    if (!coefficients.a.trim() || !coefficients.b.trim() || !coefficients.c.trim()) {
      setResult(["a, b, c коэффициент бүрийг оруулна уу."]);
      return;
    }
    if (![a, b, c].every(Number.isFinite)) {
      setResult(["Зөв тоон коэффициент оруулна уу."]);
      return;
    }
    if (a === 0) {
      setResult(["a нь 0 байж болохгүй. Тэгвэл тэгшитгэл квадрат биш болно."]);
      return;
    }

    const discriminant = b * b - 4 * a * c;
    const lines = [`Дискриминант D = b² − 4ac = ${discriminant.toFixed(4).replace(/\.?0+$/, "")}.`];
    if (discriminant > 0) {
      const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
      const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
      lines.push(
        `D > 0 тул хоёр шийдтэй: x₁ = ${x1.toFixed(4).replace(/\.?0+$/, "")}, x₂ = ${x2.toFixed(4).replace(/\.?0+$/, "")}.`,
      );
    } else if (discriminant === 0) {
      lines.push(`D = 0 тул нэг шийдтэй: x = ${(-b / (2 * a)).toFixed(4).replace(/\.?0+$/, "")}.`);
    } else {
      lines.push("D < 0 тул бодит шийдгүй.");
    }
    setResult(lines);
  }

  return (
    <section className="support-section" id="solver">
      <div className="section-heading">
        <div>
          <p className="eyebrow">БОДОЖ ҮЗЭЭРЭЙ</p>
          <h2>Квадрат тэгшитгэл бодогч</h2>
        </div>
        <span className="section-number">01</span>
      </div>
      <p className="section-copy">
        ax² + bx + c = 0 тэгшитгэлийн коэффициентүүдийг оруулж, дискриминант болон
        шийдийг олоорой.
      </p>
      <form className="solver-card" onSubmit={solve}>
        {(["a", "b", "c"] as const).map((coefficient) => (
          <label className="coefficient-field" key={coefficient}>
            <span>{coefficient}</span>
            <input
              aria-label={`${coefficient} коэффициент`}
              onChange={(event) =>
                setCoefficients({ ...coefficients, [coefficient]: event.target.value })
              }
              step="any"
              type="number"
              value={coefficients[coefficient]}
            />
          </label>
        ))}
        <button className="button button-dark" type="submit">
          Бодох <span aria-hidden="true">→</span>
        </button>
      </form>
      {result.length > 0 && (
        <div aria-live="polite" className="result-card">
          {result.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
    </section>
  );
}

function QuizSection({
  grade,
  onComplete,
}: {
  grade: GradeFilter;
  onComplete: (correctCount: number, questionCount: number, pointsEarned: number) => void;
}) {
  const available = useMemo(
    () => questions.filter((question) => grade === "all" || question.grade <= grade),
    [grade],
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const score = available.reduce(
    (total, question, index) => total + (answers[index] === question.answer ? 1 : 0),
    0,
  );

  useEffect(() => setAnswers({}), [grade]);

  return (
    <section className="support-section" id="quiz">
      <div className="section-heading">
        <div>
          <p className="eyebrow">МЭДЛЭГЭЭ ШАЛГААРАЙ</p>
          <h2>Богино сорил</h2>
        </div>
        <span className="section-number">02</span>
      </div>
      <p className="section-copy">Зөв хариулт бүр +10 оноо. Одоогийн оноо: {score * 10}.</p>
      <div className="quiz-list">
        {available.map((question, index) => {
          const chosen = answers[index];
          return (
            <article className="quiz-card" key={question.question}>
              <p className="quiz-question">
                <span>{String(index + 1).padStart(2, "0")}</span>
                {question.question}
              </p>
              <div className="quiz-options">
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.answer;
                  const className =
                    chosen === undefined
                      ? "quiz-option"
                      : isCorrect
                        ? "quiz-option correct"
                        : chosen === optionIndex
                          ? "quiz-option incorrect"
                          : "quiz-option";
                  return (
                    <button
                      className={className}
                      disabled={chosen !== undefined}
                      key={option}
                      onClick={() => {
                        if (chosen !== undefined) return;
                        const nextAnswers = { ...answers, [index]: optionIndex };
                        setAnswers(nextAnswers);
                        if (Object.keys(nextAnswers).length === available.length) {
                          const correctCount = available.reduce(
                            (total, item, questionIndex) =>
                              total + (nextAnswers[questionIndex] === item.answer ? 1 : 0),
                            0,
                          );
                          const pointsEarned =
                            correctCount * 10 + (correctCount === available.length ? 20 : 0);
                          onComplete(correctCount, available.length, pointsEarned);
                        }
                      }}
                      type="button"
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {chosen !== undefined && <p className="quiz-explanation">{question.explanation}</p>}
            </article>
          );
        })}
        {available.length === 0 && (
          <p className="empty-state">Энэ ангид сорил алга. Өөр анги сонгоорой.</p>
        )}
      </div>
    </section>
  );
}

function FeedbackForm({ userId }: { userId: string | null }) {
  const [category, setCategory] = useState("Санал");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (text.length < 5) {
      setStatus("Дор хаяж 5 тэмдэгт бичнэ үү.");
      return;
    }

    let supabase;
    try {
      supabase = getSupabaseClient();
    } catch (error) {
      const details = getErrorMessage(error, "Тохиргооны алдаа");
      setStatus(`Supabase тохиргоог шалгана уу: ${details}`);
      return;
    }
    if (!supabase) {
      setStatus("Санал илгээхэд Supabase холболт шаардлагатай. .env.local файлаа тохируулна уу.");
      return;
    }

    setSending(true);
    setStatus("");
    try {
      const { error } = await supabase
        .from("feedback")
        .insert({ category, message: text, user_id: userId });
      if (error) {
        setStatus(`Илгээж чадсангүй: ${error.message}`);
        return;
      }
      setMessage("");
      setStatus("Санал хүсэлтийг хүлээн авлаа. Баярлалаа!");
    } catch (error) {
      const details = getErrorMessage(error, "Сүлжээний тодорхойгүй алдаа");
      setStatus(`Илгээж чадсангүй: ${details}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="support-section" id="feedback">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ХАМТДАА САЙЖРУУЛЪЯ</p>
          <h2>Санал хүсэлт</h2>
        </div>
        <span className="section-number">03</span>
      </div>
      <p className="section-copy">Дутуу томьёо эсвэл засах зүйл байвал бидэнд бичээрэй.</p>
      <form className="feedback-card" onSubmit={submitFeedback}>
        <label className="feedback-category">
          <span>Төрөл</span>
          <select onChange={(event) => setCategory(event.target.value)} value={category}>
            <option>Дутуу томьёо</option>
            <option>Алдаа</option>
            <option>Санал</option>
          </select>
        </label>
        <label className="feedback-message">
          <span>Таны санал</span>
          <textarea
            maxLength={1000}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Юу нэмэх эсвэл засах вэ?"
            value={message}
          />
        </label>
        <div className="feedback-actions">
          <button className="button button-dark" disabled={sending} type="submit">
            {sending ? "Илгээж байна…" : "Санал илгээх"} <span aria-hidden="true">↗</span>
          </button>
          <p aria-live="polite" className="feedback-status">
            {status}
          </p>
        </div>
      </form>
    </section>
  );
}

export default function Home() {
  const [formulas, setFormulas] = useState<Formula[]>(formulaRows);
  const [grade, setGrade] = useState<GradeFilter>("all");
  const [subject, setSubject] = useState<SubjectFilter>("all");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [points, setPoints] = useState(0);
  const [dbStatus, setDbStatus] = useState("");
  const [dbConnected, setDbConnected] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    try {
      setFavorites(JSON.parse(localStorage.getItem("formula-favorites") || "[]"));
      setPoints(Number(localStorage.getItem("formula-points") || 0));
      setTheme(localStorage.getItem("formula-theme") === "dark" ? "dark" : "light");
    } catch (error) {
      console.error("Төхөөрөмжийн тохиргоог уншиж чадсангүй.", error);
    }

    async function connectToSupabase() {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          setDbStatus("Локал горим · Supabase тохируулаагүй байна.");
          return;
        }

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        let user = sessionData.session?.user;
        if (!user) {
          const { data, error } = await supabase.auth.signInAnonymously();
          if (error) throw error;
          if (!data.user) throw new Error("Supabase хэрэглэгч үүсгэсэнгүй.");
          user = data.user;
        }
        if (!user) throw new Error("Supabase хэрэглэгч үүсгэсэнгүй.");

        const [formulaResult, favoriteResult, profileResult] = await Promise.all([
          supabase
            .from("formulas")
            .select(
              "id, grade_from, grade_to, subject_code, subject, topic, title, expression, created_at",
            )
            .order("id"),
          supabase.from("favorite_formulas").select("formula_id").eq("user_id", user.id),
          supabase.from("profiles").select("points").eq("id", user.id).maybeSingle(),
        ]);

        if (formulaResult.error) throw formulaResult.error;
        if (favoriteResult.error) throw favoriteResult.error;
        if (profileResult.error) throw profileResult.error;
        if (!formulaResult.data.length) {
          throw new Error("Томьёоны сан хоосон байна. Supabase migration-уудаа ажиллуулна уу.");
        }

        let profilePoints = profileResult.data?.points;
        if (profilePoints === undefined || profilePoints === null) {
          const { data, error } = await supabase
            .from("profiles")
            .upsert({ id: user.id }, { onConflict: "id" })
            .select("points")
            .single();
          if (error) throw error;
          profilePoints = data.points;
        }

        if (cancelled) return;
        const storedPoints = Number(localStorage.getItem("formula-points") || 0);
        if (Number.isFinite(storedPoints) && storedPoints > profilePoints) {
          const { error } = await supabase
            .from("profiles")
            .update({ points: storedPoints })
            .eq("id", user.id);
          if (error) throw error;
          profilePoints = storedPoints;
        }

        const remoteFormulas: Formula[] = formulaResult.data.map((formula) => ({
            id: formula.id,
            gradeFrom: formula.grade_from,
            gradeTo: formula.grade_to,
            subjectCode: formula.subject_code,
            subject: formula.subject,
            topic: formula.topic,
            title: formula.title,
            expression: formula.expression,
        }));
        const remoteFavorites = favoriteResult.data.map((favorite) => favorite.formula_id);
        const storedFavorites: unknown = JSON.parse(
          localStorage.getItem("formula-favorites") || "[]",
        );
        const localFavorites = Array.isArray(storedFavorites)
          ? storedFavorites.filter(
              (favorite): favorite is number =>
                Number.isInteger(favorite) &&
                favorite >= 0 &&
                favorite < formulaRows.length,
            )
          : [];
        const favoritesToSync = [...new Set([...remoteFavorites, ...localFavorites])];
        const newFavorites = localFavorites.filter((id) => !remoteFavorites.includes(id));

        if (newFavorites.length > 0) {
          const { error } = await supabase.from("favorite_formulas").insert(
            newFavorites.map((formulaId) => ({ user_id: user.id, formula_id: formulaId })),
          );
          if (error) throw error;
        }

        setFormulas(remoteFormulas);
        setFavorites(favoritesToSync);
        setPoints(profilePoints);
        setProfileId(user.id);
        setDbConnected(true);
        setDbStatus("Supabase-тай холбогдлоо · өгөгдөл шинэчлэгдсэн.");
        localStorage.setItem("formula-favorites", JSON.stringify(favoritesToSync));
        localStorage.setItem("formula-points", String(profilePoints));
      } catch (error) {
        if (cancelled) return;
        const message = getErrorMessage(error, "Тодорхойгүй алдаа");
        const details = message.includes("Anonymous sign-ins are disabled")
          ? "Supabase Dashboard → Authentication → Sign In / Providers → Anonymous Sign-Ins-ийг идэвхжүүлнэ үү."
          : message;
        console.error("Supabase-тай холбогдож чадсангүй.", error);
        setDbStatus(`Локал горим · Supabase холболт амжилтгүй: ${details}`);
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void connectToSupabase();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredFormulas = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return formulas.filter((formula) => {
      const matchesGrade =
        grade === "all" || (formula.gradeFrom <= grade && grade <= formula.gradeTo);
      const matchesSubject =
        subject === "all" ||
        (subject === "math" && formula.subjectCode === "M") ||
        (subject === "units" && formula.subjectCode === "U") ||
        (subject === "favorites" && favorites.includes(formula.id));
      const searchable =
        `${formula.subject} ${formula.topic} ${formula.title} ${formula.expression}`.toLocaleLowerCase();
      return matchesGrade && matchesSubject && (!query || searchable.includes(query));
    });
  }, [favorites, formulas, grade, search, subject]);

  async function toggleFavorite(id: number) {
    const removing = favorites.includes(id);
    const next = favorites.includes(id)
      ? favorites.filter((favorite) => favorite !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem("formula-favorites", JSON.stringify(next));
    } catch (error) {
      console.error("Хадгалсан томьёог хадгалж чадсангүй.", error);
    }

    if (!profileId) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    try {
      const { error } = removing
        ? await supabase
            .from("favorite_formulas")
            .delete()
            .eq("user_id", profileId)
            .eq("formula_id", id)
        : await supabase
            .from("favorite_formulas")
            .insert({ user_id: profileId, formula_id: id });
      if (error) throw error;
    } catch (error) {
      const details = getErrorMessage(error, "Тодорхойгүй алдаа");
      console.error("Хадгалсан томьёог Supabase-д бичиж чадсангүй.", error);
      setDbStatus(`Хадгалалтыг sync хийж чадсангүй: ${details}`);
    }
  }

  async function recordQuizAttempt(
    correctCount: number,
    questionCount: number,
    pointsEarned: number,
  ) {
    const updatedPoints = points + pointsEarned;
    setPoints(updatedPoints);
    try {
      localStorage.setItem("formula-points", String(updatedPoints));
    } catch (error) {
      console.error("Оноог төхөөрөмжид хадгалж чадсангүй.", error);
    }

    if (!profileId) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      const [profileUpdate, attemptInsert] = await Promise.all([
        supabase.from("profiles").update({ points: updatedPoints }).eq("id", profileId),
        supabase.from("quiz_attempts").insert({
          user_id: profileId,
          correct_count: correctCount,
          question_count: questionCount,
          points_earned: pointsEarned,
          grade: grade === "all" ? null : grade,
        }),
      ]);

      const error = profileUpdate.error ?? attemptInsert.error;
      if (error) throw error;
    } catch (error) {
      const details = getErrorMessage(error, "Тодорхойгүй алдаа");
      console.error("Сорилын үр дүнг Supabase-д хадгалж чадсангүй.", error);
      setDbStatus(`Оноог sync хийж чадсангүй: ${details}`);
    }
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem("formula-theme", next);
    } catch (error) {
      console.error("Өнгөний тохиргоог хадгалж чадсангүй.", error);
    }
  }

  const gradeOptions: GradeFilter[] = ["all", ...Array.from({ length: 12 }, (_, index) => index + 1)];
  const subjectOptions: { value: SubjectFilter; label: string }[] = [
    { value: "all", label: "Бүх хичээл" },
    { value: "math", label: "Математик" },
    { value: "units", label: "Хэмжих нэгж" },
    { value: "favorites", label: "★ Хадгалсан" },
  ];

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="site-header">
        <div className="header-inner">
          <a aria-label="Томьёоны дэвтэр нүүр" className="brand" href="#">
            <span className="brand-mark">∑</span>
            <span>Томьёоны дэвтэр</span>
          </a>
          <nav aria-label="Хэсгүүд" className="header-nav">
            <a href="#formulas">Томьёонууд</a>
            <a href="#solver">Бодогч</a>
            <a href="#quiz">Сорил</a>
          </nav>
          <div className="profile-score" aria-label="Нийт оноо">
            <span aria-hidden="true">✦</span> {points} оноо
          </div>
          <button
            aria-label={theme === "light" ? "Харанхуй горим асаах" : "Гэрэлтэй горим асаах"}
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
          >
            {theme === "light" ? "◐" : "☼"} <span>{theme === "light" ? "Горим" : "Гэрэл"}</span>
          </button>
        </div>
      </header>

      <main>
        <p aria-live="polite" className={dbConnected ? "db-status connected" : "db-status"}>
          <span aria-hidden="true">{dbConnected ? "●" : "○"}</span> {dbStatus}
        </p>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="status-dot" /> СУРАХАД АМАРХАН</p>
            <h1>
              Математикийн
              <br />
              томьёогоо <span>олоорой.</span>
            </h1>
            <p className="hero-description">
              1–12-р ангийн томьёо, дүрэм, хэмжих нэгж — нэг дороос хайж, хадгалж, давтаарай.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#formulas">
                Томьёо хайх <span aria-hidden="true">↓</span>
              </a>
              <span className="formula-total">{formulas.length} томьёоны сан</span>
            </div>
          </div>
          <div aria-hidden="true" className="hero-art">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-card art-card-main">
              <span className="art-label">ПИФАГОРЫН ТЕОРЕМ</span>
              <span className="art-equation">a² + b² = c²</span>
              <span className="art-note">Алхам бүртээ илүү итгэлтэй</span>
            </div>
            <span className="art-symbol symbol-plus">＋</span>
            <span className="art-symbol symbol-root">√x</span>
            <span className="art-symbol symbol-pi">π</span>
            <span className="art-star">✳</span>
          </div>
        </section>

        <section className="catalog-section" id="formulas">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">ТАНЫ ХИЧЭЭЛИЙН ТУСЛАХ</p>
              <h2>Томьёоны сан</h2>
            </div>
            <p className="catalog-caption">Анги, сэдэв эсвэл түлхүүр үгээр шүүж үзээрэй.</p>
          </div>

          <div className="catalog-toolbar">
            <label className="search-field">
              <span aria-hidden="true">⌕</span>
              <input
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Жишээ нь: Пифагор, хувь, кг…"
                type="search"
                value={search}
              />
              <kbd>/</kbd>
            </label>
            <button className="print-button" onClick={() => window.print()} type="button">
              Хэвлэх <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div aria-label="Анги сонгох" className="grade-filter" role="group">
            {gradeOptions.map((option) => (
              <button
                aria-pressed={grade === option}
                className={grade === option ? "filter-chip selected" : "filter-chip"}
                key={option}
                onClick={() => setGrade(option)}
                type="button"
              >
                {option === "all" ? "Бүх анги" : `${option}-р`}
              </button>
            ))}
          </div>
          <div aria-label="Хичээл сонгох" className="subject-filter" role="group">
            {subjectOptions.map((option) => (
              <button
                aria-pressed={subject === option.value}
                className={subject === option.value ? "subject-chip selected" : "subject-chip"}
                key={option.value}
                onClick={() => setSubject(option.value)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="results-meta">
            <span>{filteredFormulas.length} үр дүн</span>
            {ready && <span>★ Хадгалсан: {favorites.length}</span>}
          </div>

          {filteredFormulas.length > 0 ? (
            <div className="formula-grid">
              {filteredFormulas.map((formula: Formula) => (
                <FormulaCard
                  formula={formula}
                  isFavorite={favorites.includes(formula.id)}
                  key={formula.id}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>⌕</span>
              <h3>Томьёо олдсонгүй</h3>
              <p>
                {subject === "favorites" && favorites.length === 0
                  ? "Од дээр дарж томьёогоо хадгалаарай."
                  : "Хайлтын үг эсвэл сонгосон шүүлтүүрээ өөрчлөөд үзээрэй."}
              </p>
              <button
                className="text-button"
                onClick={() => {
                  setSearch("");
                  setSubject("all");
                  setGrade("all");
                }}
                type="button"
              >
                Шүүлтүүр арилгах →
              </button>
            </div>
          )}
        </section>

        <div className="support-grid">
          <QuadraticSolver />
          <QuizSection grade={grade} onComplete={recordQuizAttempt} />
          <FeedbackForm userId={profileId} />
        </div>
      </main>

      <footer className="site-footer">
        <a aria-label="Нүүр хуудас руу" className="brand footer-brand" href="#">
          <span className="brand-mark">∑</span>
          <span>Томьёоны дэвтэр</span>
        </a>
        <p>Математикийг алхам алхмаар. · 2026</p>
        <a className="back-top" href="#">Дээш буцах ↑</a>
      </footer>
    </div>
  );
}

function FormulaCard({
  formula,
  isFavorite,
  onToggleFavorite,
}: {
  formula: Formula;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}) {
  return (
    <article className="formula-card">
      <div className="formula-card-top">
        <span className="topic-label">{formula.topic}</span>
        <button
          aria-label={isFavorite ? "Хадгалснаас хасах" : "Хадгалах"}
          aria-pressed={isFavorite}
          className={isFavorite ? "favorite-button active" : "favorite-button"}
          onClick={() => onToggleFavorite(formula.id)}
          type="button"
        >
          {isFavorite ? "★" : "☆"}
        </button>
      </div>
      <h3>{formula.title}</h3>
      <div className="formula-expression">
        <FormulaExpression expression={formula.expression} />
      </div>
      <div className="formula-card-footer">
        <span>{formula.gradeFrom === formula.gradeTo
          ? `${formula.gradeFrom}-р анги`
          : `${formula.gradeFrom}–${formula.gradeTo}-р анги`}</span>
        <span>{formula.subject}</span>
      </div>
    </article>
  );
}
