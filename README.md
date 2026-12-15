# 이력서에 그렇게 쓰셨잖아요

AI가 부풀린 이력서로 서류 전형을 통과했다. 면접관의 의심이 다섯 칸 차기 전에 거짓말을 수습하는 실시간 면접 로그라이크다. 회사별 면접관 9명과 엔딩 46종이 등장한다.

![실시간 면접 화면](artwork/rush.png)

## 플레이

[브라우저에서 바로 플레이하기](https://alphada.github.io/interview-roguelike/)

[나비 이사 면접으로 시작하기](https://alphada.github.io/interview-roguelike/?interviewer=cat)에서 골골물산의 무언 면접을 볼 수 있다. 다시 지원하면 다른 회사가 나온다. 엔딩 도감이나 결과 화면에서 가상 지원자의 면접 후기와 이 브라우저에 저장된 최근 탈락 기록 8건을 읽을 수 있다.

[최신 릴리스](https://github.com/ALPHADA/interview-roguelike/releases/latest)에서 `interview.html`을 내려받아 PC 브라우저로 연다. 기록은 사용한 브라우저에 저장된다.

| 조작 | 기능 |
| --- | --- |
| 1, 2, 3 | 답변 선택 |
| Q | 면접관별 특수 대응 |
| E | 면접관이 서류를 보는 동안 경력 정정 |
| F | 전화 무음 |
| D | 졸업증명서 대조 |
| Enter | 진행 및 연출 건너뛰기 |

## 개발

Node.js 24에서 빌드와 테스트를 확인했다.

```sh
npm ci
npm run dev
```

- `npm test`로 엔딩과 판정 로직을 검사한다.
- `npm run build`로 정적 웹 빌드를 `dist/`에 생성한다.
- `npm run standalone`으로 이미지와 폰트가 포함된 `interview.html`을 생성한다.
- 단일 파일을 만든 뒤 `npx playwright install chromium`, `npm run browser`, `node cut-test.mjs` 순서로 브라우저 테스트를 실행한다.

Pretendard 글꼴의 라이선스는 [OFL.txt](public/OFL.txt)에 있다.
