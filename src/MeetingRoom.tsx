import {
  Building2,
  Factory,
  BriefcaseBusiness,
  Cpu,
  Truck,
  Palette,
  HardHat,
  Cat,
  Croissant,
} from "lucide-react";
import "./room.css";

const rooms = [
  [Building2, "#d7b88d", "#ecb475", "#20364c"],
  [Factory, "#97bace", "#b1a89d", "#243d56"],
  [BriefcaseBusiness, "#a8b293", "#bd8254", "#394432"],
  [Cpu, "#697898", "#8c96bc", "#24253a"],
  [Truck, "#d8a36a", "#c59365", "#643a2a"],
  [Palette, "#dc9780", "#f4d6bd", "#534066"],
  [HardHat, "#bbc1be", "#ac9175", "#364c5b"],
  [Croissant, "#f6c4bf", "#f7cb9b", "#78423d"],
  [Cat, "#efaa58", "#f9c475", "#573526"],
] as const;
type Props = {
  index: number;
  company: string;
  person: string;
  room: string;
  portrait: string;
};

export function MeetingRoom({ index, company, person, room, portrait }: Props) {
  const [Logo, wall, desk, accent] = rooms[index];
  return (
    <>
      <div className="back-wall" style={{ backgroundColor: wall }} aria-hidden>
        <div className="window">
          <img className="room" src={room} alt="" />
          <i />
          <i />
        </div>
        <div className="company-sign" style={{ backgroundColor: accent }}>
          <Logo />
          {company}
        </div>
        <div className="clock-face" />
      </div>
      <div className="tabletop" style={{ backgroundColor: desk }} aria-hidden />
      <svg className="materials" viewBox="0 0 1200 250" aria-hidden>
        <defs>
          <linearGradient id="paper">
            <stop stopColor="#d4cbbc" />
            <stop offset=".55" stopColor="#fffdf0" />
            <stop offset="1" stopColor="#e6dfd1" />
          </linearGradient>
          <linearGradient id="cup">
            <stop stopColor="#b4a895" />
            <stop offset=".32" stopColor="#fff" />
            <stop offset=".85" stopColor="#eee2c9" />
            <stop offset="1" stopColor="#aba294" />
          </linearGradient>
          <linearGradient id="brass" x2="0" y2="1">
            <stop stopColor="#fff0bd" />
            <stop offset=".34" stopColor="#c2894a" />
            <stop offset="1" stopColor="#ffdc89" />
          </linearGradient>
        </defs>
        <g stroke="#352820" strokeWidth="2.5" strokeLinejoin="round">
          <ellipse
            fill="#2f160c55"
            stroke="none"
            cx="610"
            cy="135"
            rx="212"
            ry="19"
          />
          <path fill="#263442" d="M485 98H715L745 168H455Z" />
          <path fill="url(#paper)" d="M502 103H703L725 163H478Z" />
          <path
            stroke="#aba49d"
            strokeWidth="2"
            d="M507 147h126m-125 6h99m-95-12h130"
          />
          <path fill="#b9b6b1" d="M660 142h36l4 14h-40Z" />
          <g className="documents">
            <ellipse
              fill="#48210a66"
              stroke="none"
              cx="295"
              cy="147"
              rx="145"
              ry="13"
            />
            <path fill="#f3ddad" d="M212 91H416V143L378 153H154V135Z" />
            <path
              stroke="#958572"
              strokeWidth="2"
              d="M158 141h217l39-11m-254 17h214l39-10"
            />
            <path fill="#405c7a" d="M201 87H414V116L375 137H153Z" />
            <path fill="#e7e3d9" d="M204 79H412V112L375 130H161V113Z" />
            <path
              stroke="#a39d90"
              strokeWidth="2"
              d="M162 119h209l40-17m-249 22h211l38-16"
            />
            <path fill="url(#paper)" d="M204 79H412L373 114H160Z" />
            <path
              stroke="#98999c"
              d="M260 87h110m-117 6h93m-101 6h110m-120 6h88"
            />
            <path fill="#a7bbca" d="M213 86h33l-22 17h-34Z" />
            <path fill="#edb95d" d="M183 114h51v13h-51Z" />
            <path fill="#252637" d="M262 112l114-18l7 4l-108 19l-20-1Z" />
            <path stroke="#deb075" strokeWidth="4" d="M355 97l6 5" />
          </g>
          <g className="coffee">
            <ellipse
              fill="#48210a55"
              stroke="none"
              cx="131"
              cy="149"
              rx="50"
              ry="10"
            />
            <path fill="url(#cup)" d="M79 53H148L138 143Q114 155 90 143Z" />
            <path
              fill={accent}
              d="M84 81Q112 92 144 81L140 118Q114 128 87 118Z"
            />
            <ellipse cx="113" cy="53" rx="35" ry="6" fill="#fff5dc" />
            <ellipse
              cx="113"
              cy="54"
              rx="30"
              ry="3.5"
              fill="#3f2821"
              stroke="none"
            />
          </g>
          <g transform="translate(813 71)">
            <path fill="#381e1380" stroke="none" d="M0 77H304L350 97H10Z" />
            <path fill="#64402a" d="M0 76L21 2H293L318 76Z" />
            <path fill="url(#brass)" d="M18 0H293L305 79H6Z" />
            <path fill={accent} d="M24 6H287L297 72H14Z" />
            <path fill="#784125" d="M0 77H313V88H0Z" />
            <path stroke="#f5ca87" d="M4 78H309" />
            <g
              textAnchor="middle"
              stroke="none"
              fill="#ffdf9a"
              fontWeight="700"
            >
              <text x="65" y="47" fontSize="22">
                면접관
              </text>
              <text x="201" y="49" fontSize="29">
                {person}
              </text>
            </g>
            <path stroke="#ba9154" d="M110 19V58" />
          </g>
        </g>
      </svg>
      <img className="interviewer" src={portrait} alt={person} />
    </>
  );
}
