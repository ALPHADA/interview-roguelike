import { PhoneCall, PenLine, Timer, FileCheck2 } from "lucide-react";
import { CAT, YAWN, HIRED, type Run } from "./game";
import { conditions, limit, rules, type Live, type Control } from "./live";

export function Pressure({
  r,
  s,
  act,
}: {
  r: Run;
  s: Live;
  act: (c: Control) => void;
}) {
  const c = conditions(r, s);
  const [title] = rules[r.company];
  const rule = () => {
    if (c.leg) return "다리 풀기 " + (5.2 - s.elapsed).toFixed(1) + "초";
    switch (r.company) {
      case 0:
        return s.fixed ? "자세 양호" : "말 끊기 금지";
      case 1:
        return r.step === 7 ? "녹취 대조 중" : "녹취 중";
      case 2:
        return c.salary + "만 · 협상 " + (2 - s.negotiations);
      case 3:
        return (
          "잠들기 " + Math.ceil(c.energy) + "초" + (s.awake ? "" : " · 깨우기")
        );
      case 4:
        return s.fixed ? "자세 양호" : "다리 떨림 주의";
      case 5:
        return "금지어 “" + c.ban + "”";
      case 6:
        return c.eye ? "눈 맞추기" : s.fixed ? "시선 고정" : "시선 대기";
      case CAT:
        return ["앞발 내밀기", "꼬리 탁탁", "눈 맞춤"][r.step];
      default:
        return c.expression
          ? c.smile
            ? "미소 짓기"
            : "정색하기"
          : c.smile
            ? "미소 유지"
            : "무표정 유지";
    }
  };
  const active =
    (r.company === 5 && !s.rebooted) ||
    c.leg ||
    c.eye ||
    c.expression ||
    (r.company === 2 && s.negotiations < 2) ||
    (r.company === 3 && !s.awake);
  const urgent =
    c.leg ||
    c.eye ||
    c.expression ||
    (r.company === 2 && c.salary <= 3000) ||
    (r.company === 3 && c.energy < 15);
  return (
    <div className="pressure">
      <button
        className={"job " + (urgent ? "alarm" : "")}
        disabled={!active}
        onClick={() => act("rule")}
        title={rules[r.company][1]}
      >
        {active && <kbd>Q</kbd>}
        <span>{rule()}</span>
      </button>
      <div
        className={
          "countdown " + (c.left <= 3 ? "last" : c.speaking ? "talk" : "")
        }
      >
        <span>
          <Timer />
          {c.speaking ? "질문 중" : c.left <= 3 ? "마감 임박" : "답변"}　
          {Math.max(0, c.left).toFixed(1)}초
        </span>
        <i style={{ width: Math.max(0, (c.left / limit(r)) * 100) + "%" }} />
      </div>
      <div className="tasks">
        {c.ringing && (
          <button
            className="alarm hush"
            onClick={() => act("phone")}
            title="벨소리 끄기 (F)"
          >
            <PhoneCall />
            무음 F · {Math.max(0, Math.ceil(5.5 - s.elapsed))}
          </button>
        )}
        {c.inspect && (
          <button
            className="verify"
            onClick={() => act("check")}
            title="졸업증명서 대조 (D)"
          >
            <FileCheck2 />
            대조 D
          </button>
        )}
        {c.canEdit && !c.inspect && !c.ringing && (
          <button
            className={"alter " + (c.reading ? "safe" : "")}
            onClick={() => act("edit")}
            title="서류를 볼 때 몰래 경력 정정 · 의심 -1"
          >
            <PenLine />
            {c.reading
              ? "서류 보는 중 · 수정 E"
              : s.elapsed < 1.6
                ? "아직 수정 금지"
                : "수정하면 발각!"}
          </button>
        )}
        {!c.inspect && !c.ringing && !c.canEdit && (
          <span>{s.notice || title}</span>
        )}
      </div>
    </div>
  );
}
export const cutNames = [
  "의자째 퇴장",
  "서류 파쇄",
  "경비원 출동",
  "사직서 제출",
  "자리 교체",
];
export function cutFor(id: number) {
  if (id === YAWN || id === HIRED) return -1;
  if (id === 3) return 3;
  if (id === 2) return 4;
  if (id === 4 || [11, 12, 19, 28, 29, 37, 41].includes(id)) return 2;
  if ([7, 8, 9, 10, 14, 15, 17, 18, 25, 27, 33, 42].includes(id)) return 1;
  return id >= 7 ? 0 : -1;
}
export function Cut({
  id,
  src,
  skip,
}: {
  id: number;
  src: string;
  skip: () => void;
}) {
  const cut = cutFor(id);
  return (
    <button
      className={"cut film" + cut}
      aria-label="연출 건너뛰기"
      onClick={skip}
    >
      <img src={src} alt={cutNames[cut]} />
      <div className="effects" aria-hidden>
        {Array.from({ length: 22 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              animationDelay: (i % 7) * 0.07 + "s",
              animationDuration: 0.6 + (i % 5) * 0.12 + "s",
            }}
          />
        ))}
      </div>
      {cut === 1 && (
        <div className="shred">
          <div>입 사 지 원 서</div>
          <strong>▾ ▾ ▾ ▾ ▾</strong>
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              style={{
                left: 6 + i * 7.5 + "%",
                animationDelay: (i % 3) * 0.05 + "s",
              }}
            />
          ))}
        </div>
      )}
      {cut === 3 && <div className="quit">사 직 서</div>}
      {cut === 4 && <div className="promotion">대표이사　취임</div>}
      <b>{id === 4 ? "현장 검거" : cutNames[cut]}</b>
      <small>클릭해서 건너뛰기</small>
    </button>
  );
}
