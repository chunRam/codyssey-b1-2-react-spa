# B1-2 · 시네로그

[시네로그](https://codyssey-cinelog-b12-kzota.web.app)는 본 영화를 기록하고 별점과 감상평을 남기는 React 앱입니다. 제목으로 검색하거나 장르와 좋아요로 모아 볼 수 있습니다.

## 실행 방법

**[시네로그 열기](https://codyssey-cinelog-b12-kzota.web.app)**에서 **게스트로 시작 → 기록 추가**를 선택하세요. 공개 서비스의 첫 목록은 비어 있습니다. 게스트 기록을 유지하려면 로그아웃 전에 내 계정에서 회원가입하세요.

예제 영화 10편으로 로컬에서 시연하려면 Node.js 24.12 이상, npm, JDK 21과 Firebase CLI가 필요합니다. `package.json`이 있는 폴더에서 터미널을 엽니다.

```bash
npm ci
npm run emulators
```

`All emulators ready`가 보이면 같은 폴더에서 두 번째 터미널을 열고 실행하세요.

```bash
npm run dev
```

[로컬 목록](http://127.0.0.1:5173/)이 열리면 [5분 시연](docs/평가가이드.md#5분-시연-순서)을 따라 하세요. React 19, React Router 7, Vite 7, Firebase Authentication과 Firestore를 사용합니다. [설치와 테스트](GUIDE.md) · [GitHub 소스](https://github.com/chunRam/codyssey-b1-2-react-spa/tree/codex/b1-2-mission)

아래 번호는 과제 명세의 기능 요구 사항 순서입니다.

## 평가 문항별 바로가기

| 평가 문항 | 하이퍼링크 |
|---|---|
| 1. 프로젝트 구성 | [공통 화면](src/components/Layout.jsx) · [전체 구조](GUIDE.md#구성과-데이터-흐름) |
| 2. 라우팅과 404 | [라우트](src/main.jsx) · [화면별 동작](GUIDE.md#구성과-데이터-흐름) |
| 3. 컴포넌트와 props | [재사용 UI](src/components/UI.jsx) · [설명](docs/평가가이드.md#구현을-설명할-때) |
| 4. 상태와 커스텀 훅 | [목록과 상세 조회](src/hooks/useFilms.js) · [인증 상태](src/hooks/session.jsx) |
| 5. 원격 데이터 CRUD | [Firestore](src/lib/firebase.js) · [소유자 접근 규칙](firestore.rules) |
| 6. 입력 검증과 제출 | [입력 폼](src/components/FilmForm.jsx) · [모바일 화면](docs/form.jpg) |
| 7. 이벤트와 화면 변화 | [검색과 필터](src/pages/Library.jsx) · [목록 예시](docs/library.jpg) |
| 8. 배포와 검증 | [공개 서비스](https://codyssey-cinelog-b12-kzota.web.app) · [확인 결과](docs/평가가이드.md#공개-서비스-검증) |
