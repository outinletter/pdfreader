# PDFReader (웹 PDF 리더, PWA)

## 개요·기술 스택
- 순수 HTML/CSS/JS(ES 모듈), 빌드 없음. PDF.js(`lib/pdf.min.mjs`)로 렌더링, pdf-lib(`lib/pdf-lib.min.js`)로 PDF 내보내기.
- 저장: IndexedDB(`pdfreader`: `files`=PDF 원본, `meta`=주석·북마크·읽던 위치). 오프라인: `sw.js`(네트워크 우선, 실패 시 캐시).

## 폴더 구조
- `index.html` / `style.css` / `app.js` — 화면·스타일·전체 로직(탭, 뷰, 주석, 북마크, 검색, 내보내기)
- `lib/` — 내장 라이브러리(외부 CDN 사용 안 함)
- `sw.js`, `manifest.webmanifest`, `icon.svg` — PWA

## 규칙
- AI 기능·외부 API·외부 서버 전송 금지. 모든 데이터는 기기 안(IndexedDB)에만 저장.
- 주석 좌표는 PDF 사용자 공간 좌표로 저장(확대·회전과 무관). 내보내기는 표준 PDF 주석·Outlines로 기록.
- 탭별 상태는 `DOC_KEYS`로 보관·복원(`stashActive`/`loadTab`). 새 문서별 상태를 추가하면 `DOC_KEYS`·`freshDocFields`에 넣는다.
- `lib/`·`sw.js` 변경 시 `sw.js`의 `V` 캐시 버전을 올린다.
- 터치 타깃 44px 이상, 다크 모드·Reduce Motion 지원.

## 명령어
- 실행: `cd PDFReader && python3 -m http.server 8765 --bind 127.0.0.1` → http://127.0.0.1:8765 (서비스 워커는 localhost/https에서만 동작)
