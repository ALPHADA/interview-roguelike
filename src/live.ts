import { CAT, YAWN, play, promptFor, type Run } from "./game";
export const rules = [
  [
    "예절 집착",
    "말을 끊거나 다리를 꼬면 즉시 탈락. 자세 경고가 뜨면 바로잡으세요.",
  ],
  [
    "녹취 감사",
    "앞서 한 말을 기억하세요. 녹취 검사 때는 진술 기록을 열 수 없습니다.",
  ],
  [
    "연봉 삭감",
    "4초마다 200만 원 삭감. 두 번만 재협상할 수 있어요. 2,400만 원 미만이면 퇴장입니다.",
  ],
  [
    "졸음 주의",
    "면접관이 62초 뒤 잠듭니다. 한 번만 깨워서 15초를 벌 수 있어요.",
  ],
  ["자세 단속", "다리가 떨리기 시작하면 3초 안에 발을 바닥에 붙이세요."],
  [
    "AI 채용관",
    "금지어를 말하면 즉시 탈락. Q로 한 번만 금지어를 바꿀 수 있습니다.",
  ],
  ["관상 면접", "시선이 흔들리면 눈을 맞추세요. 서류를 볼 때는 기다리세요."],
  ["표정 심사", "표정 요청이 뜨면 대답 전에 미소 또는 정색을 선택하세요."],
  [
    "무언 면접",
    "나비 이사는 말이 없습니다. 시선을 따라가며 세 번의 행동으로 마음을 얻으세요.",
  ],
] as const;
export const isSheet = (r: Run) => r.step === 6 && !r.jp;
export const limit = (r: Run) =>
  isSheet(r)
    ? r.shield
      ? 20
      : 15
    : r.step === 5 && r.english
      ? 7
      : r.step === 4
        ? 10
        : r.step === 0
          ? 16
          : 13;
export const position = (r: Run) => r.route.indexOf(r.step);
export function initial() {
  return {
    elapsed: 0,
    total: 0,
    smile: false,
    fixed: false,
    muted: false,
    checked: false,
    negotiations: 0,
    rebooted: false,
    awake: false,
    notice: "",
  };
}
export type Live = ReturnType<typeof initial>;
export type Result = ReturnType<typeof play>;
export function resetQuestion(s: Live) {
  return {
    ...s,
    elapsed: 0,
    fixed: false,
    muted: false,
    checked: false,
    notice: "",
  };
}
export function forbidden(r: Run, rebooted = false) {
  const texts = promptFor(r).choices.map((x) => x.text);
  const target = texts[(r.step + r.mood + r.quiz + Number(rebooted)) % 3];
  const words = target.match(/[가-힣a-zA-Zぁ-龯]{2,}/g) ?? [];
  return (
    words.find((w) => texts.filter((t) => t.includes(w)).length === 1) ??
    target.slice(0, 3)
  );
}
export function conditions(r: Run, s: Live) {
  const t = s.elapsed;
  const left = limit(r) - t;
  const salary = 4200 + 600 * s.negotiations - 200 * Math.floor(s.total / 4);
  const energy = 62 + (s.awake ? 15 : 0) - s.total;
  const speaking = r.company !== CAT && !isSheet(r) && t < 1.15;
  const ringing = (r.step === 4 || (r.step === 5 && r.english)) && !s.muted;
  const inspect = r.step === 5 && r.english && !s.checked;
  const canEdit =
    r.company !== CAT &&
    !r.corrected &&
    !r.used.includes(1) &&
    [0, 1, 2, 5].includes(r.step);
  const reading = canEdit && t >= 1.6 && t < 5.1;
  const posture =
    (r.company === 0 || r.company === 4) &&
    position(r) % 2 === 1 &&
    !s.fixed &&
    !isSheet(r);
  const leg = posture && t >= 2.2;
  const eye =
    r.company === 6 && !s.fixed && !isSheet(r) && t >= 1.2 && !reading;
  const smile = (r.step + r.mood) % 2 === 0;
  const expression = r.company === 7 && !isSheet(r) && s.smile !== smile;
  const ban = r.company === 5 && !isSheet(r) ? forbidden(r, s.rebooted) : "";
  return {
    salary,
    energy,
    speaking,
    ringing,
    inspect,
    canEdit,
    reading,
    leg,
    eye,
    smile,
    expression,
    ban,
    left,
  };
}
function stop(r: Run, end: number, line: string, text: string): Result {
  return {
    next: r,
    choice: { text, line, risk: 0, lie: false },
    end,
    line,
    delta: 0,
  };
}
export function expired(r: Run, s: Live): Result | undefined {
  const c = conditions(r, s);
  if (r.company === 3 && c.energy <= 0)
    return stop(r, 35, "드르렁… 합격… 옆 지원자분…", "면접관이 잠들었다.");
  if (r.company === 2 && c.salary < 2400)
    return stop(r, 34, "계좌번호 드릴 테니 매달 입금하세요.", "연봉 협상 결렬");
  if (c.leg && s.elapsed >= 5.2) return legs(r);
  if (c.ringing && s.elapsed >= 5.5)
    return stop(
      r,
      40,
      "전화 주신 분이 더 적극적이시네요. 바꿔 주세요.",
      "벨소리를 방치했다.",
    );
  if (c.left <= 0 && r.company === CAT)
    return stop(r, YAWN, "하아아암……", "가만히 기다렸다.");
  if (c.left <= 0)
    return isSheet(r)
      ? play(r, 2)
      : stop(r, 30, "답변은 우편으로 보내세요. 다음 분!", "답변 시간 초과");
}
function legs(r: Run) {
  return stop(
    r,
    r.company === 0 ? 32 : 36,
    "다리 풀고 짐 싸시면 되겠습니다.",
    "자세를 고치지 않았다.",
  );
}
export type Control = "rule" | "phone" | "edit" | "check";
export function interact(
  r: Run,
  s: Live,
  cmd: Control,
): { r: Run; s: Live; result?: Result } {
  const c = conditions(r, s);
  if (cmd === "phone" && c.ringing)
    return { r, s: { ...s, muted: true, notice: "진동으로 전환" } };
  if (cmd === "check" && c.inspect)
    return { r, s: { ...s, checked: true, notice: "졸업 연도 대조 완료" } };
  if (cmd === "edit" && c.canEdit && !c.inspect && !c.ringing) {
    if (!c.reading)
      return {
        r,
        s,
        result: stop(
          r,
          41,
          "지금 제 앞에서 경력을 고치신 겁니까?",
          "서류 수정 발각",
        ),
      };
    return {
      r: {
        ...r,
        corrected: true,
        claim: r.real,
        doubt: Math.max(0, r.doubt - 1),
      },
      s: { ...s, checked: true, notice: "경력 정정 완료" },
    };
  }
  if (cmd !== "rule") return { r, s };
  if (c.leg) return { r, s: { ...s, fixed: true, notice: "바른 자세" } };
  if (r.company === 2 && s.negotiations < 2)
    return {
      r,
      s: { ...s, negotiations: s.negotiations + 1, notice: "연봉 +600만 원" },
    };
  if (r.company === 3 && !s.awake)
    return { r, s: { ...s, awake: true, notice: "졸음 +15초" } };
  if (r.company === 5 && !s.rebooted)
    return { r, s: { ...s, rebooted: true, notice: "금지어 변경 완료" } };
  if (c.eye) return { r, s: { ...s, fixed: true, notice: "시선 고정" } };
  if (r.company === 7) return { r, s: { ...s, smile: !s.smile } };
  return { r, s };
}
export function decide(r: Run, s: Live, index: number, action = false): Result {
  const timeout = expired(r, s);
  if (timeout) return timeout;
  const c = conditions(r, s);
  if (r.company === CAT) return play(r, index, action);
  if (action) return play(r, index, true);
  const answer = promptFor(r).choices[index].text;
  if (c.speaking && r.company === 0)
    return stop(r, 31, "제 질문도 대신 하시죠. 면접도 혼자 보시고.", answer);
  if (c.leg && r.company === 0) return legs(r);
  if (c.ban && answer.includes(c.ban))
    return stop(
      r,
      37,
      "오류 403. 금지어 ‘" + c.ban + "’ 입력. 지원자 삭제.",
      answer,
    );
  if (r.company === 1 && r.step === 7 && index !== r.answers[1])
    return stop(r, 33, "녹취를 재생합니다. “" + r.history[1] + "”", answer);
  if (c.ringing)
    return stop(r, 40, "말씀은 안 들리고 벨소리만 들립니다.", answer);
  const issue = c.inspect
    ? [42, "졸업 연도가 다른데요?"]
    : c.speaking
      ? [43, "제가 질문을 끝내기도 전에요?"]
      : c.leg
        ? [36, "발이 먼저 퇴근했는데요."]
        : c.eye
          ? [38, "제 뒤에 누가 있나요?"]
          : c.expression
            ? [39, "지금 그 표정이 맞다고 보세요?"]
            : null;
  const penalty = issue ? (c.inspect || c.leg ? 2 : 1) : 0;
  if (issue && r.doubt + penalty >= 5) {
    const t = stop(r, Number(issue[0]), String(issue[1]), answer);
    t.next = { ...r, doubt: 5 };
    t.delta = 5 - r.doubt;
    return t;
  }
  const t = play({ ...r, doubt: r.doubt + penalty }, index);
  if (issue && t.end === undefined) t.line = issue[1] + " " + t.line;
  if (
    issue &&
    t.end !== undefined &&
    t.end >= 7 &&
    r.doubt + t.choice.risk < 5 &&
    t.next.doubt >= 5
  ) {
    t.end = Number(issue[0]);
    t.line = String(issue[1]);
  }
  t.delta = t.next.doubt - r.doubt;
  return t;
}
