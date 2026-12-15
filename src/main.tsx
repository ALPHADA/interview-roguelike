import { Pressure, Cut, cutFor } from "./Pressure";
import {
  initial,
  resetQuestion,
  interact,
  conditions,
  expired,
  decide,
  rules,
  position,
  limit,
  type Control,
  type Result,
} from "./live";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  BookOpen,
  ChevronRight,
  X,
  RotateCcw,
  Building2,
  FileText,
  GlassWater,
  Coffee,
  Clock3,
  Ellipsis,
  PersonStanding,
  PhoneCall,
  ArrowRight,
  Table2,
  Hand,
  Eye,
  Paperclip,
} from "lucide-react";
import { companies, people, reasons } from "./data";
import {
  CAT,
  YAWN,
  catStages,
  catFocus,
  isWin,
  start,
  play,
  promptFor,
  context,
  stages,
  endings,
  actions,
  type Run,
} from "./game";
import { sound } from "./audio";
import { MeetingRoom } from "./MeetingRoom";
import "./style.css";
import "./story.css";
import "./live.css";
declare global {
  interface Window {
    pictures?: Record<string, string>;
  }
}
const art = (key: string) =>
  window.pictures?.[key] ?? "./office/" + key + ".webp";
const two = (n: number) => String(n).padStart(2, "0");
const clock = (n: number) => two(Math.floor(n / 60)) + ":" + two(n % 60);
const icons = [GlassWater, FileText, Clock3, Coffee, Ellipsis, PersonStanding];
const mood = [
  "자꾸 벽시계를 곁눈질한다.",
  "“저는 배짱 있는 사람이 좋더군요.”",
  "“연봉은 먼저 일어나는 쪽이 이기죠.”",
];
const old = JSON.parse(localStorage.getItem("interview") || "null");
const stories = [
  [
    "대한상사",
    "답변을 짧게 하래서",
    "질문 끝나기 전에 네, 했습니다. 면접도 짧게 끝났어요.",
  ],
  [
    "골골물산",
    "저보다 이력서가 오래 남았어요",
    "저는 나가라는데 이력서는 두고 가래요. 이사님이 그 위에서 주무신다고.",
  ],
  [
    "한결물산",
    "연봉 협상 팁 드립니다",
    "물 한 모금 마시고 왔더니 200 깎였어요. 목마른 분은 집에서 드세요.",
  ],
  [
    "미래산업",
    "녹취 다시 들어봤는데요",
    "제가 들어도 제가 거짓말하고 있더라고요. 근데 그때만큼은 진심이었어요.",
  ],
  [
    "정도전자",
    "드디어 합격 소리 들었습니다",
    "옆 지원자한테 하신 잠꼬대였어요. 오늘은 이걸로 버텨 보려고요.",
  ],
];
type Stats = {
  reviews?: { company: string; answer: string; line: string; id: number }[];
  total: number;
  wins: number;
  ids: number[];
  fast: number | null;
};
function load(): Stats {
  return (
    JSON.parse(localStorage.getItem("bluff-v1") || "null") || {
      total: 0,
      wins: 0,
      ids: [],
      fast: null,
    }
  );
}
function Resume({ r }: { r: Run }) {
  return (
    <section className="sheet">
      <Paperclip className="clip" />
      <div className="paperhead">
        <b>입 사 지 원 서</b>
        <small>지원처　{companies[r.company]}</small>
      </div>
      <div className="identity">
        <img src={art("candidate")} alt="지원자 사진" />
        <div>
          <b>
            {r.name} <small>만 {r.age}세</small>
          </b>
          <p>{r.role} 부문　·　경력직</p>
        </div>
        <strong>서류 합격</strong>
      </div>
      <dl>
        {[
          ["경력", r.claim],
          ["성과", r.record],
          ["특기", r.skill],
          [
            "추천인",
            r.signature +
              ["　010-••••-8282", "　010-••••-1004", "　010-••••-7942"][
                r.reference
              ],
          ],
        ].map(([label, val]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>
      <div className="memo">
        <b>내 실제 경력</b>　{r.real}
        <br />
        {
          [
            "잠깐, 추천인 번호도 내 번호잖아…",
            "추천인… 이거 엄마 번호인데?",
            "친구야, 추천 대본 꼭 외워 줘.",
          ][r.reference]
        }
      </div>
    </section>
  );
}
function Excel({
  r,
  time,
  submit,
}: {
  r: Run;
  time: number;
  submit: (index: number) => void;
}) {
  const [value, write] = useState("");
  const answer = (r.a + r.b + r.c) * 100;
  return (
    <section className="excel">
      <h2>
        <Table2 /> B4에 급여 합계 입력 <b>{Math.max(0, Math.ceil(time))}초</b>
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(Number(value) === answer ? 0 : 1);
        }}
      >
        <table>
          <thead>
            <tr>
              <th></th>
              <th>A · 이름</th>
              <th>B · 급여 (만 원)</th>
            </tr>
          </thead>
          <tbody>
            {[r.a, r.b, r.c].map((v, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{["대표", "전무", "나"][i]}</td>
                <td>{v * 100}</td>
              </tr>
            ))}
            <tr>
              <td>4</td>
              <td>합계</td>
              <td>
                <input
                  autoFocus
                  required
                  aria-label="급여 합계"
                  inputMode="numeric"
                  placeholder="숫자 입력"
                  value={value}
                  onChange={(e) =>
                    write(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                />
              </td>
            </tr>
          </tbody>
        </table>
        <button className="submit">합계 제출 ↵</button>
      </form>
    </section>
  );
}
type Phase = "intro" | "ask" | "pause" | "reply" | "cut" | "end";
function Game() {
  const [stats, setStats] = useState(load);
  const [r, setRun] = useState(() =>
    start(
      !stats.total,
      [],
      new URLSearchParams(location.search).get("interviewer") === "cat",
    ),
  );
  const [phase, setPhase] = useState<Phase>("intro");
  const [muted, setMuted] = useState(localStorage.getItem("mute") === "yes");
  const [full, setFull] = useState(false);
  const [modal, setModal] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [turn, setTurn] = useState<ReturnType<typeof play> | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [fresh, setFresh] = useState(false);
  const [live, setLive] = useState(initial);
  const current = useRef(live);
  const synced = useRef(0);
  const tickFn = useRef(() => {});
  const decisionTime = useRef(0);
  const timer = useRef(0),
    locked = useRef(false);
  const intro = phase === "intro",
    asking = phase === "ask",
    end = phase === "end",
    reply = phase === "reply";
  const question = promptFor(r),
    person = people[r.company],
    company = companies[r.company];
  const id = turn?.end,
    win = id !== undefined && isWin(id);
  const cat = r.company === CAT;
  const stage = cat ? catStages[r.step] : stages[r.step];
  const portrait = (n: number) => art("person-" + r.company + "-" + n);
  const face =
    cat &&
    turn &&
    r.step === 0 &&
    id === undefined &&
    turn.next.answers[0] === r.mood
      ? 2
      : id === YAWN && !reply
        ? 5
        : !turn
          ? asking && conditions(r, live).reading
            ? 4
            : 0
          : win
            ? 1
            : id !== undefined
              ? 3
              : turn.delta > 1
                ? 5
                : turn.delta > 0
                  ? 2
                  : turn.delta < 0
                    ? 1
                    : 4;
  const taken = turn?.next.used ?? r.used;
  const guest =
    ((r.step === 7 && r.company !== 1) || r.step === 8) && !intro && !end;
  const intervening = turn?.next.step === r.step;
  const label = intervening
    ? person
    : r.step === 7 && r.company !== 1
      ? "대표"
      : r.step === 8
        ? "대표 아들"
        : r.step === 6 && r.jp && !turn
          ? "面接官"
          : person;

  const excel = asking && r.step === 6 && !r.jp;
  const hint = cat
      ? "시선 · " + catFocus[r.mood]
      : r.step === 5 && r.english
        ? (live.muted ? "무음 전환 완료" : "엄마 전화") +
          " · " +
          (live.checked ? "서류 확인 완료" : "졸업증명서 대조")
        : context(r),
    jp = r.step === 6 && r.jp;
  const doubt = turn?.next.doubt ?? r.doubt;
  const toolsEnabled = asking && !excel && !cat;
  useEffect(() => {
    for (let i = 0; i < 6; i++) new Image().src = portrait(i);
  }, [r.company]);
  const ringing = asking && !modal && conditions(r, live).ringing;
  useEffect(() => {
    if (!ringing) return;
    sound("ring");
    const id = setInterval(() => sound("ring"), 2000);
    return () => clearInterval(id);
  }, [ringing]);
  useEffect(() => {
    if (guest) sound("door");
  }, [guest, r.step]);
  function update(v: typeof live) {
    current.current = v;
    setLive(v);
  }
  function sync() {
    const now = performance.now();
    const dt = (now - synced.current) / 1000;
    synced.current = now;
    const old = current.current;
    const s = { ...old, elapsed: old.elapsed + dt, total: old.total + dt };
    update(s);
    if (
      Math.ceil(limit(r) - old.elapsed) !== Math.ceil(limit(r) - s.elapsed) &&
      limit(r) - s.elapsed < 3
    )
      sound("pen");
    return s;
  }
  function show(t: Result) {
    locked.current = true;
    setTurn(t);
    if (t.end !== undefined) {
      decisionTime.current = Date.now();
      const cut = cutFor(t.end);
      if (cut >= 0) new Image().src = art("cut-" + cut);
    }
    setPhase("pause");
    sound("pen");
  }
  tickFn.current = () => {
    if (locked.current || dialog.current?.open) return;
    const t = expired(r, sync());
    if (t) show(t);
  };
  useEffect(() => {
    if (modal) return;
    if (asking) {
      synced.current = performance.now();
      const tick = setInterval(() => tickFn.current(), 80);
      return () => clearInterval(tick);
    }
    if (phase === "pause") {
      const delay = setTimeout(() => {
        sound("paper");
        locked.current = false;
        setPhase("reply");
      }, 320);
      return () => clearTimeout(delay);
    }
    if (phase === "reply") {
      const delay = setTimeout(
        advance,
        turn?.next.step === r.step ? 1750 : 2700,
      );
      return () => clearTimeout(delay);
    }
    if (phase === "cut") {
      const delay = setTimeout(() => setPhase("end"), 1950);
      return () => clearTimeout(delay);
    }
  }, [phase, modal]);
  function begin() {
    timer.current = Date.now();
    synced.current = performance.now();
    update(initial());
    sound("paper");
    setPhase("ask");
  }
  function act(cmd: Control) {
    if (
      !asking ||
      locked.current ||
      dialog.current?.open ||
      (excel && !(cmd === "rule" && [2, 3].includes(r.company)))
    )
      return;
    const s = sync(),
      timeout = expired(r, s);
    if (timeout) return show(timeout);
    const outcome = interact(r, s, cmd);
    if (outcome.result) return show(outcome.result);
    if (outcome.s !== s) sound("pen");
    update(outcome.s);
    setRun(outcome.r);
  }
  function choose(index: number, action = false) {
    if (
      !asking ||
      locked.current ||
      dialog.current?.open ||
      (action && (!toolsEnabled || r.used.includes(index)))
    )
      return;
    show(decide(r, sync(), index, action));
  }
  function advance() {
    if (!reply || !turn || locked.current) return;
    if (id !== undefined) {
      locked.current = true;
      const sec = Math.floor((decisionTime.current - timer.current) / 1000);
      const isNew = !stats.ids.includes(id);
      const updated = {
        reviews: win
          ? stats.reviews
          : [
              { company, answer: turn.choice.text, line: turn.line, id },
              ...(stats.reviews ?? []),
            ].slice(0, 8),
        total: stats.total + 1,
        wins: stats.wins + Number(win),
        ids: isNew ? [...stats.ids, id] : stats.ids,
        fast: win ? stats.fast : Math.min(stats.fast ?? Infinity, sec),
      };
      localStorage.setItem("bluff-v1", JSON.stringify(updated));
      setStats(updated);
      setSeconds(sec);
      setFresh(isNew);
      setPhase(cutFor(id) >= 0 ? "cut" : "end");
      sound(win ? "chime" : "stamp");
    } else {
      sound("pen");
      if (turn.next.step !== r.step) update(resetQuestion(current.current));
      synced.current = performance.now();
      setRun(turn.next);
      setTurn(null);
      setPhase("ask");
    }
  }
  function retry() {
    locked.current = false;
    setTurn(null);
    setRun(start(false, r.visited));
    setPhase("intro");
    sound("paper");
  }
  function open(name: string) {
    if (
      excel ||
      phase === "cut" ||
      (name === "resume" && r.step === 7 && r.company === 1)
    )
      return;
    if (dialog.current) dialog.current.scrollTop = 0;
    setModal(name);
    dialog.current?.showModal();
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        e.repeat ||
        dialog.current?.open ||
        excel ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      if (phase === "cut" && (e.key === "Enter" || e.code === "Space")) {
        e.preventDefault();
        setPhase("end");
        return;
      }
      const shortcut = (
        { KeyQ: "rule", KeyE: "edit", KeyF: "phone", KeyD: "check" } as Record<
          string,
          Control
        >
      )[e.code];
      if (shortcut) {
        act(shortcut);
        return;
      }
      if (["1", "2", "3"].includes(e.key)) choose(r.order[+e.key - 1]);
      if (
        (e.key === "Enter" || e.code === "Space") &&
        !(
          document.activeElement instanceof HTMLButtonElement &&
          document.activeElement.matches(":focus-visible")
        )
      ) {
        e.preventDefault();
        if (intro) begin();
        else if (reply) advance();
        else if (end) retry();
      }
    }
    function screen() {
      setFull(!!document.fullscreenElement);
    }
    document.addEventListener("keydown", keys);
    document.addEventListener("fullscreenchange", screen);
    return () => {
      document.removeEventListener("keydown", keys);
      document.removeEventListener("fullscreenchange", screen);
    };
  });
  function tool(i: number, spot = false) {
    const Icon = icons[i],
      used = r.used.includes(i);
    return (
      <button
        key={i}
        className={spot ? "spot s" + i : ""}
        title={actions[i] + (used ? " (사용함)" : "")}
        aria-label={actions[i]}
        disabled={!toolsEnabled || used}
        onClick={() => choose(i, true)}
      >
        <Icon />
        {!spot && actions[i]}
      </button>
    );
  }
  return (
    <main className={intro ? "cover" : guest ? "visiting" : ""}>
      {phase === "cut" && id !== undefined && (
        <Cut
          id={id}
          src={art("cut-" + cutFor(id))}
          skip={() => setPhase("end")}
        />
      )}
      <div
        className={[
          "scene",
          turn ? "zoom" : "",
          taken.includes(1) ? "no-papers" : "",
          taken.includes(3) ? "no-coffee" : "",
        ].join(" ")}
      >
        <MeetingRoom
          index={r.company}
          person={person}
          company={company}
          room={art("room-" + r.company)}
          portrait={portrait(face)}
        />
        {guest && (
          <img
            className="guest"
            src={art("guest-" + (r.step === 7 ? 1 : 0))}
            alt={r.step === 7 ? "대표" : "경쟁 지원자"}
          />
        )}
      </div>
      <header>
        <div className="logo">
          <i />
          최종면접
        </div>
        <nav>
          {!intro && (
            <button
              disabled={excel || (r.step === 7 && r.company === 1)}
              title="내 이력서와 진술"
              onClick={() => open("resume")}
            >
              <FileText />
            </button>
          )}
          <button
            disabled={excel}
            className="book"
            onClick={() => open("book")}
          >
            <BookOpen />
            엔딩 도감{" "}
            <small>
              {stats.ids.length}
              <span>/{endings.length}</span>
            </small>
          </button>
          <button
            title={muted ? "소리 켜기" : "소리 끄기"}
            onClick={() => {
              localStorage.setItem("mute", muted ? "no" : "yes");
              setMuted(!muted);
              sound("pen");
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          {document.fullscreenEnabled && (
            <button
              title={full ? "전체 화면 종료" : "전체 화면"}
              onClick={() =>
                full
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              }
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
        </nav>
      </header>
      {intro ? (
        <div className="opening">
          <div className="pitch">
            <div className="kicker">
              제 {stats.total + 1}차 지원　 /　{company}
            </div>
            <h1>
              이력서에
              <br />
              <span>그렇게</span>
              <br />
              쓰셨잖아요<span>.</span>
            </h1>
            <p>
              <b>
                {person} · {rules[r.company][0]}
              </b>
              <br />
              {rules[r.company][1]}
            </p>
            <button className="go" onClick={begin}>
              면접실 입장 <ArrowRight />
            </button>
          </div>
          <Resume r={r} />
        </div>
      ) : end && id !== undefined && turn ? (
        <section className="ending">
          <div className="result">
            <div className="meta">
              {company}　/　{person} · {stage}
            </div>
            <h3>{question.q}</h3>
            <p>“{turn.choice.text}”</p>
            <strong>{turn.line}</strong>
            <div className={"stamp " + (win ? "win" : "")}>
              {win ? (id === 3 || id === 4 ? "사건 종결" : "합격") : "불합격"}
            </div>
            <div className="meta">
              No. {two(id + 1)}　{endings[id][0]} {fresh && <em>NEW</em>}
            </div>
            <h2>{endings[id][1]}</h2>
            <div className="meta">
              면접 시간 {clock(seconds)}
              {!cat && `　·　거짓말 ${turn.next.lies}회　·　의심 ${doubt}/5`}
            </div>
            <div className="resultButtons">
              <button className="retry" onClick={retry}>
                <RotateCcw /> 다시 지원하기
              </button>
              <button className="reviewsLink" onClick={() => open("reviews")}>
                면접 후기 보기
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
          {toolsEnabled && (
            <div className="spots">{[1, 2, 3].map((i) => tool(i, true))}</div>
          )}
          {excel ? (
            <>
              <Excel r={r} time={limit(r) - live.elapsed} submit={choose} />
              {[2, 3].includes(r.company) && (
                <button
                  className="excelRule"
                  onClick={() => act("rule")}
                  disabled={
                    r.company === 2 ? live.negotiations === 2 : live.awake
                  }
                >
                  {r.company === 2
                    ? "연봉 " + conditions(r, live).salary + "만 · 재협상"
                    : "잠들기 " +
                      Math.ceil(conditions(r, live).energy) +
                      "초 · 깨우기"}
                </button>
              )}
            </>
          ) : (
            <section className="interview">
              {asking && <Pressure r={r} s={live} act={act} />}
              <div className="speaker">
                <span>{label}</span>
                {hint && (
                  <span
                    className={
                      "incident" + (r.step === 4 && asking ? " ring" : "")
                    }
                  >
                    {r.step === 4 && <PhoneCall />}
                    {hint}
                  </span>
                )}
              </div>
              <h1 aria-live="polite">
                {phase === "pause" ? "···" : turn ? turn.line : question.q}
              </h1>
              {!turn ? (
                <div className="answers" lang={jp ? "ja" : "ko"}>
                  {r.order.map((a, i) => (
                    <button key={i} onClick={() => choose(a)}>
                      <kbd>{i + 1}</kbd>
                      {question.choices[a].text}
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="response">
                  <div>나　“{turn.choice.text}”</div>
                  <b>
                    {cat
                      ? id === YAWN
                        ? "면접관 취침 직전"
                        : win
                          ? "골골송 재생 중"
                          : "판정 보류"
                      : turn.delta === 0
                        ? "의심 변화 없음"
                        : turn.delta > 0
                          ? "의심 +" + turn.delta
                          : "의심 " + turn.delta}
                  </b>
                  <button
                    disabled={!reply}
                    style={{
                      animationDuration:
                        turn.next.step === r.step ? "1.75s" : "2.7s",
                    }}
                    className="go next"
                    onClick={advance}
                  >
                    {id !== undefined
                      ? "결과 확인"
                      : turn.next.step === r.step
                        ? "질문으로 돌아가기"
                        : "계속하기"}
                    <ChevronRight />
                  </button>
                </div>
              )}
            </section>
          )}
          <footer>
            <div>
              <span>
                <Building2 /> {two(position(r) + 1)} / {two(r.route.length)}
                {"　"}
                {r.step === 5 && r.english ? "긴급 검증" : stage}
              </span>
              {!cat && (
                <div className="meter" title="의심이 5칸이 되면 탈락합니다">
                  <Eye /> 의심{" "}
                  {Array.from({ length: 5 }, (_, i) => (
                    <i key={i} className={i < doubt ? "lit" : ""} />
                  ))}{" "}
                  <small>{doubt}/5</small>
                </div>
              )}
            </div>
            {cat ? (
              <span>나비 이사의 시선을 따라가세요.</span>
            ) : (
              <div className="tools">{actions.map((_, i) => tool(i))}</div>
            )}
            <button disabled={excel} onClick={() => open("hint")}>
              <Hand />
              행동 힌트
            </button>
          </footer>
        </>
      )}
      <dialog
        ref={dialog}
        onClose={() => setModal("")}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <button
            className="close"
            title="닫기"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {modal === "reviews" ? (
            <>
              <h2>면접 후기</h2>
              <p>
                “떨어지면 처음부터 다시 하고.”
                <br />
                “취준이 원래 그래.”
              </p>
              <h3>다른 지원자들 · 가상 후기</h3>
              {[...stories]
                .slice(stats.total % stories.length)
                .concat(stories.slice(0, stats.total % stories.length))
                .map(([name, title, body]) => (
                  <section className="post" key={name}>
                    <small>{name}</small>
                    <b>{title}</b>
                    <p>{body}</p>
                  </section>
                ))}
              <h3>내 탈락 기록 · 이 브라우저에만 저장</h3>
              {!stats.reviews?.length && <p>아직 기록이 없습니다.</p>}
              {stats.reviews?.map(({ company, answer, line, id }, i) => (
                <section className="post" key={i}>
                  <small>
                    {company} · No. {two(id + 1)}
                  </small>
                  <b>“{answer}”</b>
                  <p>{line}</p>
                  {endings[id][1]}
                </section>
              ))}
            </>
          ) : modal === "book" ? (
            <>
              <h2>
                엔딩 도감　{stats.ids.length} / {endings.length}
              </h2>
              <p>
                완료 {stats.total}회　성공 {stats.wins}회　최단 탈락{" "}
                {stats.fast === null ? "—" : clock(stats.fast)}
              </p>
              <button className="reviewsLink" onClick={() => open("reviews")}>
                면접 후기와 내 탈락 기록 보기
              </button>
              {endings.map(([s, desc], i) => (
                <div
                  key={i}
                  className={"entry " + (stats.ids.includes(i) ? "found" : "")}
                >
                  <small>{two(i + 1)}</small>
                  <em>{isWin(i) ? "특별" : "탈락"}</em>
                  {stats.ids.includes(i) ? (isWin(i) ? s : desc) : "???"}
                </div>
              ))}
              {old && (
                <details>
                  <summary>이전 버전 탈락 도감 · {old.ids.length}/40</summary>
                  <p>
                    완료 {old.total}회　합격 {old.wins}회
                  </p>
                  {old.ids.map((i: number) => (
                    <p key={i}>{reasons[i]}</p>
                  ))}
                </details>
              )}
            </>
          ) : modal === "resume" ? (
            <>
              <Resume r={r} />
              <h3>내가 한 말</h3>
              {r.route
                .filter((i) => r.history[i])
                .map((index, i) => (
                  <p key={i}>
                    {two(i + 1)}　{r.history[index]}
                  </p>
                ))}
            </>
          ) : (
            <>
              <h2>면접실에서 살아남기</h2>
              {cat ? (
                <>
                  <p>{rules[CAT][1]}</p>
                  <p>
                    첫 번째로 건넨 물건을 두 번째 행동에 씁니다. 마지막엔 나비
                    이사가 하는 인사를 잘 보세요.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    의심이 5칸 차면 탈락합니다. 실수를 인정하거나 끝까지
                    밀어붙여 보세요. 면접관이 앞서 한 말을 다시 물을 수
                    있습니다.
                  </p>
                  <h3>
                    {person} · {rules[r.company][0]}
                  </h3>
                  <p>{rules[r.company][1]}</p>
                  <p>
                    질문 중에 답하면 의심이 오릅니다. 제한 시간 안에 답하지
                    않으면 탈락합니다. 전화는 F로 무음, 졸업증명서는 D로
                    대조하세요. 서류를 읽는 순간에 E로 경력을 한 번 정정할 수
                    있습니다. Q는 면접관별 대응입니다.
                  </p>
                  <p>{mood[r.mood]}</p>
                  <p>
                    행동은 각각 한 번씩, 답변 전에 사용합니다. 침묵하면 비밀이
                    새어 나올 수 있고, 물을 마시면 엑셀 시험 시간이 5초
                    늘어납니다. 너무 긴장한 상태에서는 사레에 주의하세요.
                  </p>
                </>
              )}
              <p>
                숫자 1~3으로 답변 선택 · Enter로 계속하기
                <br />
                우측 상단에서 이력서와 이전 답변 확인
              </p>
            </>
          )}
        </article>
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Game />);
