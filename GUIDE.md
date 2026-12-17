# B1-2 · React 싱글 페이지 앱

[Codyssey](https://github.com/chunRam/codyssey) / AI·SW 기초 / B1-2

**React · 라우팅 · 상태 관리**

## 시네로그

관람한 영화의 제목, 관람일, 장르, 별점, 포스터와 감상평을 기록한다. 영화 제목으로 검색하고 장르와 좋아요로 추리거나 별점순으로 정렬할 수 있다. 상단 통계에는 전체 관람 편수, 평균 별점, 좋아요 수가 표시된다.

![시네로그 데스크톱 목록](docs/library.jpg)

[모바일 작성 화면](docs/form.jpg) · [시연 순서와 React 설명](docs/평가가이드.md) · [과제 브랜치](https://github.com/chunRam/codyssey-b1-2-react-spa/tree/codex/b1-2-mission)

[공개 서비스](https://codyssey-cinelog-b12-kzota.web.app)에서 **게스트로 시작**을 선택하면 빈 목록이 열린다. 아래 로컬 데모에서는 예제 10편을 제공한다.

## 처음 실행하기

Node.js 24.12 이상과 npm, JDK 21, Firebase CLI가 필요하다. Chrome 자동화에는 Google Chrome도 필요하다. 검증에 사용한 버전은 Node.js 24.24.0, Firebase CLI 14.26.0, Java 21이다. 처음 설치할 때는 패키지와 에뮬레이터를 받을 인터넷 연결이 필요하다.

1. 터미널에서 이 README와 `package.json`이 있는 B1-2 폴더를 연다. `node -v`, `java -version`, `firebase --version`으로 준비 상태를 확인한다. Firebase CLI가 없으면 `npm install -g firebase-tools@14.26.0`으로 설치한다. macOS에서는 JAVA_HOME이 없고 Android Studio가 기본 위치에 설치되어 있으면 포함된 Java를 자동으로 사용한다.
2. 첫 번째 터미널에서 아래 두 명령을 순서대로 실행한다. Firebase 로그인, 원격 프로젝트, .env 파일은 필요 없다.

```sh
npm ci
npm run emulators
```

3. `All emulators ready`가 나오면 첫 터미널을 그대로 두고 같은 폴더에서 두 번째 터미널을 연다.

```sh
npm run dev
```

4. [시네로그 열기](http://127.0.0.1:5173)에서 기록 추가를 누른다. 직접 로그인하려면 [로그인 화면](http://127.0.0.1:5173/login)을 새 시크릿 창에서 먼저 연다. 에뮬레이터에서는 테스트용 이메일과 비밀번호만 사용한다.

로컬에서는 `demo-cinelog-b12`의 Auth(9099)와 Firestore(8080)에 연결한다. 웹 서버(5173)와 에뮬레이터는 이 컴퓨터의 127.0.0.1에만 바인딩한다. 4400, 4500, 9150도 비어 있어야 한다. 포트가 사용 중이면 동일한 앱을 중복 실행했는지 먼저 확인한다.

- 처음 열면 로컬 게스트로 로그인하고 예제 10편을 해당 사용자에게 한 번만 저장한다. 삭제한 예제는 새로고침해도 다시 생기지 않는다. 개별 기록은 Firestore에서 읽고 쓴다.
- 게스트는 로그아웃하면 기존 기록에 재접속할 수 없다. 계속 쓰려면 로그아웃 전에 내 계정에서 회원가입한다. 별도 계정의 접근은 새 시크릿 창과 일반 창을 비교해 확인한다.
- 종료할 때는 각 터미널에서 Ctrl+C를 한 번씩 누른다. 에뮬레이터에서 `Export complete`가 나올 때까지 기다린다. 인증 계정과 문서를 `.local/data`에 보관하고 다음 실행 때 불러온다. 강제 종료 시 마지막 변경이 사라질 수 있다. 이 폴더와 로그는 Git에서 제외한다.
- 연결 오류가 나면 에뮬레이터 터미널에서 두 서비스가 모두 실행 중인지 확인하고 화면의 다시 시도를 누른다.

## 자동 검증과 빌드

에뮬레이터와 웹 앱을 실행한 채 세 번째 터미널에서 아래 명령을 실행한다.

```sh
npm test
npm run test:e2e
```

첫 명령은 입력 검증·필터와 Firestore 보안 규칙을 검사한다. 두 번째는 Chrome에서 새 테스트 계정으로 등록부터 삭제까지 실제 요청을 보낸다. 실행할 때마다 로컬 테스트 계정과 예제가 생성된다. 세부 시연은 [평가 가이드](docs/평가가이드.md)를 참고한다.

빌드한 앱을 확인할 때는 웹 서버만 종료하고 다음을 실행한다. 주소는 동일하다. `dist-demo`는 에뮬레이터 전용이고 Firebase Hosting 대상에서 제외한다.

```sh
npm run build:demo
npm run preview
```

## 구성과 데이터 흐름

React 19, React Router 7, Vite 7, Firebase JS SDK 13의 Auth와 Firestore Lite, CSS, Lucide, Noto Sans KR을 사용한다. 배경과 포스터 10종은 직접 제작한 일러스트이며 앱에 포함되어 있다.

| 경로 | 화면과 동작 |
| --- | --- |
| `/` | 내 기록으로 이동 |
| `/films`, `/favorites` | 목록과 좋아요, 검색·필터·정렬을 URL에 유지 |
| `/films/new` | 필수값 검증, 포스터 미리보기, 저장 후 상세 이동 |
| `/films/:id` | 단건 조회와 삭제 확인, 삭제 후 목록 이동 |
| `/films/:id/edit` | 기존 기록 편집, 성공 시 상세 이동 |
| `/login`, `/profile` | 이메일 가입·로그인, 익명 로그인, 계정 전환과 로그아웃 |
| 그 밖의 경로 | 404와 홈 링크 |

- `src/main.jsx`에서 라우트를 선언한다. `src/pages`는 각 화면, `src/components`는 공통 레이아웃·폼·카드·상태 표시를 담당한다.
- `src/hooks/session.jsx`에서 Context로 로그인 상태를 공유한다. `useFilms`가 목록과 상세 조회를 담당하고 `useMemo`로 검색 결과를 계산한다.
- `src/lib/firebase.js`에서 `users/{uid}/films/{id}`를 읽고 쓴다. `firestore.rules`가 소유자, 허용 필드, 자료형, 길이, 별점 범위와 서버 시각을 확인한다. 날짜의 실제 달력 유효성과 미래 날짜는 폼에서 검증한다.
- 한 계정의 전체 목록을 받아 브라우저에서 정렬한다. 동시 편집 시 이전 버전의 저장·삭제는 거부한다. 다른 창의 변경은 다시 조회하면 보인다.

## 운영 연결 준비

운영 환경은 [Firebase Hosting](https://codyssey-cinelog-b12-kzota.web.app), Firebase Authentication, 서울 리전의 Firestore를 사용한다. 아래는 별도 환경에서 재배포할 때 확인할 항목이다.

1. B1-2에 사용할 프로젝트와 Hosting 사이트를 확인하고 기본 Firestore 데이터베이스 및 Authentication의 익명, 이메일/비밀번호 로그인을 준비한다. 이 규칙은 지정된 경로 이외의 접근을 허용하지 않으므로 공유 프로젝트의 기존 규칙과 충돌하는지 먼저 확인한다.
2. `.env.example`을 `.env.production.local`로 복사한다. 대상 웹 앱의 apiKey, projectId, authDomain, appId를 대응하는 네 항목에 입력한다. CI에서는 빌드 환경변수로 등록한다. VITE 접두사가 붙은 값은 브라우저에 포함되므로 서비스 계정 키·관리자 비밀번호를 절대 넣지 않는다. 실제 설정 파일은 커밋하지 않는다.
3. `npm run build`는 운영 설정이 빠지거나 프로젝트 ID가 demo-로 시작하면 중단한다. 값을 채우면 `dist`에 운영 빌드를 생성한다. 운영 모드는 자동 게스트 로그인이나 예제 생성을 하지 않는다.
4. `firebase.json`은 Hosting 배포 전 운영 빌드, `dist` 제공, 직접 URL을 위한 `index.html` 경로 재작성과 Firestore 규칙 파일을 지정한다. 실제 배포 시 프로젝트 ID와 설정값이 일치하는지 확인하고 규칙과 Hosting을 함께 반영한다.
5. 공개 주소에서 새로고침, 비로그인 접근, 두 계정 격리와 CRUD를 다시 확인한다. 제출 시 배포 URL과 변경 사항이 반영된 저장소 URL을 함께 기록한다.

## 미션 목표

페이지를 이동해도 필요한 상태가 유지되고, 데이터 변경이 목록과 상세 화면에 일관되게 반영되는 앱을 만든다.

- 목록, 상세, 작성, 로그인 등 다섯 개 이상의 경로를 구성한다.
- Supabase 또는 Firebase에 데이터를 저장하고 조회·수정·삭제한다.
- 요청 중인 화면, 결과가 없는 화면, 오류 화면을 구분하고 재시도를 지원한다.

---

← [B1-1 반응형 포트폴리오](https://github.com/chunRam/codyssey-B4-1-my-portfolio)　·　[전체 미션](https://github.com/chunRam/codyssey)　·　[B2-1 콘솔 가계부](https://github.com/chunRam/Codyssey-B2-1-budget-app) →
