# 발표 타이머

발표시간과 질의시간을 재는 원형 카운트다운 타이머입니다. Windows 데스크톱 앱(Electron)과 웹 버전이 있습니다.

## 다운로드 (Windows)

**[PresentationTimer-Setup-1.1.0.exe 내려받기](https://github.com/doisun-www/doisun/raw/presentation-timer/presentation-timer/release/PresentationTimer-Setup-1.1.0.exe)** (64비트, 약 77MB)

받은 파일을 실행해 설치하세요. 코드 서명이 없어 Windows가 "PC 보호" 경고를 띄우면 **추가 정보 → 실행**을 누르면 됩니다. 설치 후 바탕화면과 시작 메뉴에 "발표 타이머" 바로가기가 생깁니다.

## 기능

- 시작 / 멈춤 / 종료, 발표시간·질의시간 설정(분·초, 빠른 선택)
- 알림음: 발표 3분 전(1회)·1분 전(2회), 질의 1분 전(2회), 종료음(3회). 소리 종류(벨·비프·차임)와 음량 선택
- 발표가 끝나면 질의 자동 시작(선택)
- **프레젠테이션 모드(데스크톱 앱)**: PPT·PDF·한글 슬라이드쇼 위에 타이머를 항상 띄움
  - 크기(100~500px), 위치(네 모서리), 모니터, 불투명도 조절
  - 타이머에 마우스를 올리면 시작/멈춤·종료 버튼, 마우스 휠로 크기 조절
- 설정 자동 저장, 글꼴 포함(오프라인 동작)

## 단축키 (앱, 다른 프로그램을 보고 있어도 작동)

| 키 | 동작 |
| --- | --- |
| `Ctrl+Alt+S` | 시작 / 멈춤 |
| `Ctrl+Alt+X` | 종료(처음으로) |
| `Ctrl+Alt+T` | 화면 위에 띄우기 켜기 / 끄기 |
| `Ctrl+Alt+↑` / `↓` | 띄운 타이머 크게 / 작게 |

앱 창 안에서는 스페이스(시작/멈춤), Esc(종료)도 쓸 수 있습니다.

## 파일 구성

- `index.html` — 타이머 화면(메인 창과 띄운 타이머 창이 함께 사용)
- `main.js` — Electron 메인 프로세스(띄운 타이머 창, 전역 단축키, 모니터 선택)
- `preload.js` — 화면과 메인 프로세스 사이의 연결
- `fonts/` — Barlow Semi Condensed, Noto Sans KR (SIL Open Font License)
- `build/` — 아이콘과 NSIS 설치 스크립트
- `web/index.html` — 브라우저용 단일 파일 버전(Google Fonts 사용)

## 실행과 빌드

```bash
npm install
npx electron .
```

Windows 설치 파일(`dist/PresentationTimer-Setup-<버전>.exe`)은 NSIS(`makensis`)가 있는 환경에서 만듭니다.

```bash
./build.sh
```

설치 파일은 코드 서명이 없어 처음 실행할 때 Windows가 "PC 보호" 경고를 띄울 수 있습니다(추가 정보 → 실행).
