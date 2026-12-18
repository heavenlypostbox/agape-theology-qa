# 아가페 조직신학 Q&A (하늘우체통TV)

2026년 이후 **하늘우체통TV** 아카이브(유튜브 · 네이버 블로그)를 바탕으로, 조건 없는 아가페 사랑과 새 언약의 관점에서 지속 업데이트되는 반응형 조직신학 Q&A 웹 앱입니다.

## 주요 특징

- **엄격한 출처 제한:** 모든 답변 본문은 2026년 이후 하늘우체통 콘텐츠만을 근거로 작성되며, 외부 신학자·교회사 인용은 보조 인용구(`subQuote`)로만 제한합니다.
- **미학습 주제 안내(Fallback):** 검색 결과가 없으면 지어내지 않고 *"이 주제는 하늘우체통 아카이브(2026년 이후)에 아직 기록되지 않은 내용입니다. 앞으로 이어질 메시지에서 다룰 수 있도록 기록해 두겠습니다."*를 출력하며, 브라우저 로컬에 질문을 메모해 둘 수 있습니다.
- **8대 조직신학 분류:** 서론 · 신론 · 기독론 · 성령론 · 인간론 · 구원론 · 교회론 · 종말론.
- **최신 반영 표시:** 상단에 `마지막 동기화 일시(KST)`를, 최근 7일 이내 추가된 카드에 `신규 추가됨` 배지를 표시합니다. 카테고리 판별이 애매한 항목은 `검토 필요` 배지로 필터링할 수 있습니다.
- **자동 업데이트 파이프라인:** GitHub Actions가 매일 오전 6시(KST) 네이버 블로그 RSS와 유튜브 채널을 확인해 신규 콘텐츠를 Gemini로 정제·분류하고 `src/data/agapeTheologyData.json`에 자동 병합·커밋합니다.

## 프로젝트 구조

```text
agape-theology-qa/
├── .github/workflows/
│   └── sync-theology-qa.yml       # 매일 KST 06:00 자동 수집·병합·푸시
├── data/
│   └── processed_ids.json         # 중복 방지용 처리 완료 ID/URL 목록
├── scripts/
│   ├── requirements.txt           # 파이프라인 Python 의존성
│   └── sync_content.py            # RSS/YouTube 수집 → Gemini Q&A 추출 → JSON 병합
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── AgapeQaExplorer.tsx    # 검색·필터·아코디언·미기록 메모 통합
│   │   ├── CategoryTabs.tsx       # 8대 조직신학 필터 탭
│   │   ├── FallbackNotice.tsx     # 미학습 주제 안내 및 질문 메모
│   │   ├── QaAccordionCard.tsx    # 아코디언 Q&A 카드 + 출처/New/검토 배지
│   │   └── SearchHero.tsx         # 상단 동기화 상태 + 검색창 + 추천 키워드
│   ├── data/
│   │   └── agapeTheologyData.json # Q&A 데이터 (직접 수정/추가 가능)
│   └── types/
│       └── theology.ts            # TypeScript 타입 정의
├── .env.example
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── vercel.json
```

## 1. 로컬 실행 (MacBook)

Node.js 18.18 이상(권장 20/22)이 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 2. 자동화 파이프라인 로컬 테스트

```bash
cp .env.example .env
# .env 파일에 GEMINI_API_KEY 입력

python3 -m venv .venv
source .venv/bin/activate
pip install -r scripts/requirements.txt

# 저장 없이 테스트
python scripts/sync_content.py --dry-run --max-items 3

# 실제 병합 실행
python scripts/sync_content.py
```

## 3. GitHub Actions & Vercel 자동 배포 설정

1. 이 폴더를 GitHub 저장소에 푸시합니다.
2. GitHub 저장소 **Settings → Secrets and variables → Actions**에서 등록:
   - **Secrets:**
     - `GEMINI_API_KEY` *(필수)*
     - `YOUTUBE_API_KEY` *(선택 — 미등록 시 유튜브 공식 RSS 피드로 자동 수집)*
   - **Variables:**
     - `NAVER_BLOG_RSS_URL` = `https://rss.blog.naver.com/gomtinghouse.xml`
     - `YOUTUBE_CHANNEL_ID` = `UCp6WLXI-lUDAwb6MaVcHa1A`
     - `GEMINI_MODEL` = `gemini-2.5-flash` *(선택)*
3. **Actions → Sync Agape Theology Q&A → Run workflow**로 수동 테스트(`dry_run: true` 권장).
4. [Vercel](https://vercel.com)에서 **Add New Project → 해당 GitHub 저장소 선택 → Deploy** (프론트엔드는 정적 JSON을 읽으므로 Vercel 쪽에 별도 API 키를 넣을 필요가 없습니다).
5. 이후 매일 KST 오전 6시에 새 글/영상이 감지되면 GitHub Actions가 JSON을 자동 커밋·푸시하고, Vercel이 즉시 재배포합니다.
