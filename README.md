# 🎮 능력치 — 나의 스탯 관리

하루하루 한 일을 기록하면 Gemini AI가 어떤 능력치가 얼마나 성장했는지 추론해서
경험치를 부여하는, 게임 캐릭터 관리창 스타일의 자기계발 앱입니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:5173 접속.

처음에는 게스트 모드로 실행되며 데이터는 브라우저(localStorage)에 저장됩니다.

## 경험치 규칙

- 레벨당 100 XP, 만렙은 Lv.1000
- AI가 하루 기록에 부여하는 XP는 최대 150 (성실한 하루 기준 70~120)
- 수동 보정도 이력으로 남아 성장 그래프에 반영됨

## 환경 변수 (.env)

`.env.example`을 복사해 `.env`를 만들고 값을 채우세요.

### 1. Gemini API (AI 분석 기능)

1. https://aistudio.google.com/apikey 접속 (구글 계정 필요)
2. "API 키 만들기" 클릭 → 키 복사
3. `.env`의 `VITE_GEMINI_API_KEY`에 붙여넣기 → 개발 서버 재시작

> ⚠️ 이 방식은 API 키가 브라우저 번들에 포함되므로 개인용으로만 쓰세요.
> 공개 배포할 경우 키 사용량 제한을 걸거나 Firebase AI Logic으로 옮기는 것을 권장합니다.

### 2. Firebase (클라우드 저장 + Google 로그인)

1. https://console.firebase.google.com 에서 프로젝트 생성
2. 웹 앱(</>) 등록 → `firebaseConfig` 값을 `.env`의 `VITE_FIREBASE_*`에 복사
3. Authentication → Sign-in method → Google 활성화
4. Firestore Database → 데이터베이스 만들기 (위치: asia-northeast3 서울 권장)
5. Firestore 규칙 탭에 아래 규칙 붙여넣기:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

`.env`에 Firebase 값이 모두 채워지면 자동으로 Google 로그인 화면이 나타나고,
데이터가 Firestore(`users/{uid}/...`)에 저장됩니다.

## 배포 (Firebase Hosting)

```bash
npm run build
npx firebase-tools login
npx firebase-tools init hosting   # public 디렉터리: dist, SPA: yes
npx firebase-tools deploy
```

## 폴더 구조

```
src/
├── ai/           # Gemini 프롬프트 및 API 호출
├── assets/       # 전역 스타일 (Tailwind)
├── components/   # 공통 UI (Layout, Modal, XpBar, LevelBadge 등)
├── data/         # 초기 스탯 시드, localStorage 어댑터
├── features/     # 기능별 컴포넌트 (dashboard, skills, activities)
├── firebase/     # Firebase 설정·인증·Firestore·Storage
├── hooks/        # useAuth(로그인 상태), useStats(데이터 전역 관리)
├── pages/        # 라우팅 단위 페이지
└── utils/        # 레벨 계산, 날짜 유틸
```
