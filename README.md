# DarkFolio

Next.js App Router, TypeScript, Tailwind CSS, MongoDB Atlas와 Mongoose로 만든 다크 테마 개인 포트폴리오입니다. 방문자는 공개 프로젝트를 확인하고, 관리자는 프로필 및 프로젝트를 관리할 수 있습니다.

## 시작하기

필요 환경: Node.js LTS (20 이상 권장), npm, MongoDB Atlas 또는 MongoDB 인스턴스

```powershell
npm install
Copy-Item .env.example .env.local
```

`.env.local`을 열어 다음 값을 설정합니다.

| 변수 | 설명 |
| --- | --- |
| `MONGODB_URI` | MongoDB 연결 문자열 |
| `ADMIN_PASSWORD_HASH` | bcrypt로 해시한 관리자 비밀번호 |
| `SESSION_SECRET` | 32자 이상의 무작위 세션 서명 키 |

관리자 비밀번호 해시 생성:

```powershell
node -e "console.log(require('bcryptjs').hashSync('원하는-관리자-비밀번호', 12))"
```

세션 비밀값 생성:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

개발 서버:

```powershell
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다. `/login`에서 설정한 관리자 비밀번호로 로그인하면 프로필과 프로젝트를 관리할 수 있습니다.

## 기능

- 반응형 다크 포트폴리오: 소개, 기술 스택, 프로젝트, 연락처 섹션
- 공개된 프로젝트 목록 및 상세 페이지
- 관리자 로그인: bcrypt 비밀번호 비교, 8시간 만료의 HttpOnly·SameSite 세션 쿠키
- 프로젝트 등록·수정·삭제 및 공개/비공개, 메인 강조 설정
- 프로필과 연락처 관리
- 서버 측 권한 검사 및 입력값(URL 포함) 검증
- 비공개 프로젝트는 공개 화면과 비인증 API 응답에서 제외

처음 실행 시 프로필은 교체 가능한 안내용 예시로 표시되며 프로젝트 목록은 비어 있습니다. 관리자 화면에서 본인 정보와 프로젝트를 등록하세요.

## 배포 (Vercel)

1. 프로젝트를 GitHub 저장소에 올리고 Vercel에서 저장소를 가져옵니다.
2. Vercel 프로젝트 설정의 Environment Variables에 `MONGODB_URI`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`을 등록합니다.
3. MongoDB Atlas Network Access에 배포 서비스의 접속 방식을 허용하고 DB 사용자를 구성합니다.
4. Vercel에서 프로덕션 배포 후 사이트와 `/login`을 확인합니다.

실제 GitHub 저장소 생성과 Vercel 배포는 계정 권한 및 환경변수 입력이 필요합니다. 배포 URL은 해당 계정에서 생성된 뒤 확인할 수 있습니다.

## 브랜드 에셋과 개인 정보

현재 화면의 L 심볼은 멋쟁이사자처럼 공식 로고 이미지가 아닌 텍스트 기반 임시 표시입니다. 공식 로고는 사용 권한과 브랜드 가이드를 확인한 원본 파일을 `public/images/`에 추가한 뒤 사용하세요. 이름, 소개, 기술, 연락처, 프로젝트는 관리자 페이지에서 실제 정보로 바꿔 주세요.

## 확인 명령

```powershell
npm run lint
npm run build
```
