#!/usr/bin/env python3
"""
하늘우체통TV 아가페 조직신학 Q&A 자동 수집 · 추출 · 병합 파이프라인

1. 네이버 블로그 RSS 피드 및 유튜브 채널(Data API v3 또는 RSS 폴백)에서 신규 콘텐츠 수집
2. data/processed_ids.json으로 이미 처리된 글/영상 중복 제거
3. 2026년(MIN_PUBLISH_YEAR) 이후 발행 콘텐츠만 필터링
4. Gemini API를 사용해 엄격한 하늘우체통 신학 원칙에 따라 Q&A 추출 및 8대 카테고리 분류
5. 애매한 분류·신규 주제·자막 누락 시 needsReview=True 플래그 부여
6. src/data/agapeTheologyData.json 및 data/processed_ids.json 병합 저장 (변경 있을 때만)
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import sys
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import feedparser
import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv

KST = timezone(timedelta(hours=9))
ROOT_DIR = Path(__file__).resolve().parent.parent
ARCHIVE_PATH = ROOT_DIR / "src" / "data" / "agapeTheologyData.json"
PROCESSED_PATH = ROOT_DIR / "data" / "processed_ids.json"

USER_AGENT = "AgapeTheologySyncBot/1.0 (+https://github.com/agape-theology-qa)"
REQUEST_TIMEOUT = 20

CATEGORY_MAP = {
    "prolegomena": "서론",
    "theology-proper": "신론",
    "christology": "기독론",
    "pneumatology": "성령론",
    "anthropology": "인간론",
    "soteriology": "구원론",
    "ecclesiology": "교회론",
    "eschatology": "종말론",
}

CATEGORY_PREFIX = {
    "prolegomena": "pro",
    "theology-proper": "theo",
    "christology": "chr",
    "pneumatology": "pneu",
    "anthropology": "anth",
    "soteriology": "sot",
    "ecclesiology": "ecc",
    "eschatology": "esc",
}

SYSTEM_PROMPT = """너는 윤홍진 선교사(하늘우체통TV)의 '아가페 조직신학 Q&A 아카이브' 전담 편집자다.
아래에 제공되는 단일 콘텐츠(유튜브 대본/설명 또는 네이버 블로그 글)에서만 핵심 신학 질문과 답변(Q&A)을 추출하라.

[절대 준수 신학 및 데이터 원칙]
1. 출처 제한 (절대 준수): 메인 답변 본문(`summary`, `answerParagraphs`)은 **오직 제공된 선교사님 원문 텍스트에서만** 추출해 작성한다. 외부 전통 신학, 율법주의적 해석, 타 신학자·목회자의 이름이나 견해는 메인 답변 본문에 **절대로** 섞지 마라.
2. 원문에 없는 내용은 메인 답변에 절대 지어내지 마라.
3. 개혁주의·복음주의 신학 확증 인용(`subQuote` — 메인 답변과 철저히 분리): 타 신학자·목회자의 견해는 오직 별도의 보조 필드(`subQuote`)에만 작성한다. 메인 답변의 논지가 정통 개혁주의·복음주의 신학과 일치함을 뒷받침하는 공신력 있는 신학자·목회자(예: 존 칼빈, 마르틴 루터, 아우구스티누스, 존 오웬, 조나단 에드워즈, 찰스 스펄전, 헤르만 바빙크, 마틴 로이드 존스, J. I. 패커, 존 스토트, 팀 켈러, 싱클레어 퍼거슨, 데인 오틀런드, 마이클 리브스, C. S. 루이스 등) 또는 역사적 신앙고백서의 견해를 1~2문장으로 포함하라. `author`(한글명+영문명)와 실존 저서/출처명(`note`, 예: 『기독교 강요』 3권)을 정확히 표기하고, 없는 책이나 가짜 쪽수는 절대 지어내지 마라.
4. 톤앤매너: 정죄나 두려움이 아닌 무조건적인 아가페 사랑과 새 언약의 자유함, 따뜻하고 명료한 어조를 유지한다. (Done → Do, Being → Doing, 영·혼·몸 구분, 인과응보·자기비하·양태론 금지)
5. 카테고리(categoryId): 반드시 아래 8개 중 가장 적합한 1개를 선택한다.
   - prolegomena (서론: 새 언약의 관점, 성경을 읽는 아가페적 렌즈)
   - theology-proper (신론: 하나님의 본질(아가페 사랑), 아버지의 마음)
   - christology (기독론: 예수 그리스도의 십자가, 단번에 이루신 완전한 구속)
   - pneumatology (성령론: 내주하시는 성령, 기름 부으심과 자동적 삶)
   - anthropology (인간론: 옛 사람과 새 사람, 그리스도 안에서의 진짜 정체성)
   - soteriology (구원론: 은혜로 말미암은 구원, 조건 없는 용납과 의로움)
   - ecclesiology (교회론: 아가페 공동체, 그리스도의 몸 된 교회의 본질)
   - eschatology (종말론: 이미 임한 하나님 나라, 두려움 없는 완성의 소망)
6. 추출 개수: 일반 묵상/글은 1~2개를 추출하고, '아가페 아카이브'·'새언약 칼럼' 등 분량이 긴 심층 콘텐츠(5,000자 이상)는 중요한 고유 개념·비유·소주제(예: 하나님의 반어법, 슬픈 허용, 옹알이 교육법 등)가 빠지지 않도록 **2~4개의 세부 Q&A**로 나누어 추출한다. 만약 순수 공지/찬양 연주(B/G)/일상 인사 등으로 신학적 문답을 추출할 근거가 부족하면 `qaItems`를 빈 배열 `[]`로 반환한다.
7. 품질 필터링 및 검토 플래그(needsReview):
   - 유튜브 설명문만 있더라도 신학적 논지가 명확하고 충분히 충실하면 정상 Q&A로 추출하고 `needsReview: false`로 둔다.
   - 만약 원문이 너무 빈약해 근거 있는 Q&A를 만들기 어렵거나(순수 홍보/짧은 인사/자막·설명 모두 부족), 억지로 추측해야 하는 경우라면 억지로 만들지 말고 `qaItems`를 빈 배열 `[]`로 반환한다.
   - 오직 원문 내부에 명백한 장절 오타·모순이 있거나 8대 카테고리 어디에도 정말 애매하게 걸치는 예외적인 경우에만 `needsReview: true`와 짧은 `reviewReason`을 남긴다.

[출력 JSON 스키마]
{
  "qaItems": [
    {
      "categoryId": "prolegomena|theology-proper|christology|pneumatology|anthropology|soteriology|ecclesiology|eschatology",
      "question": "방문자가 검색할 법한 자연스러운 한국어 질문",
      "summary": "1~2문장의 핵심 요약 (Done/Being 우선)",
      "answerParagraphs": ["문단 1", "문단 2", "문단 3"],
      "scriptures": ["요한일서 4:8"],
      "keywords": ["키워드1", "키워드2", "키워드3"],
      "subQuote": {
        "text": "인용 문구",
        "author": "인물명",
        "note": "원문에서 인용된 맥락 설명"
      },
      "needsReview": false,
      "reviewReason": ""
    }
  ]
}
"""


@dataclass
class RawContent:
    key: str
    source_type: str  # "youtube" | "blog"
    title: str
    url: str
    published_at: str  # YYYY-MM-DD or ISO
    series: str
    body: str
    video_id: str | None = None
    has_transcript: bool = True


def now_kst_iso() -> str:
    return datetime.now(KST).replace(microsecond=0).isoformat()


def strip_html(raw: str) -> str:
    if not raw:
        return ""
    soup = BeautifulSoup(raw, "html.parser")
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    text = soup.get_text(separator="\n")
    text = html.unescape(text)
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines()]
    return "\n".join(line for line in lines if line)


def parse_entry_date(entry: Any) -> tuple[str, int | None]:
    for attr in ("published_parsed", "updated_parsed"):
        parsed = getattr(entry, attr, None)
        if parsed:
            dt = datetime(*parsed[:6], tzinfo=timezone.utc).astimezone(KST)
            return dt.strftime("%Y-%m-%d"), dt.year
    for key in ("published", "updated"):
        val = entry.get(key, "") if isinstance(entry, dict) else getattr(entry, key, "")
        m = re.search(r"(\d{4})-(\d{2})-(\d{2})", str(val))
        if m:
            return f"{m.group(1)}-{m.group(2)}-{m.group(3)}", int(m.group(1))
    return "", None


def fetch_naver_blog_full_text(url: str) -> str:
    """RSS 본문이 축약된 경우 모바일 네이버 블로그 페이지에서 본문을 보조 추출."""
    try:
        parsed = urlparse(url)
        mobile_url = url
        if parsed.netloc == "blog.naver.com":
            mobile_url = url.replace("https://blog.naver.com", "https://m.blog.naver.com", 1)
        resp = requests.get(mobile_url, headers={"User-Agent": USER_AGENT}, timeout=REQUEST_TIMEOUT)
        if resp.status_code != 200:
            return ""
        soup = BeautifulSoup(resp.text, "html.parser")
        container = soup.select_one(".se-main-container") or soup.select_one("#viewTypeSelector")
        if not container:
            return ""
        return strip_html(str(container))
    except Exception:
        return ""


def fetch_naver_blog_items(rss_url: str, min_year: int) -> list[RawContent]:
    if not rss_url:
        return []
    print(f"[Blog] RSS 읽는 중: {rss_url}")
    feed = feedparser.parse(rss_url, agent=USER_AGENT)
    items: list[RawContent] = []
    for entry in feed.entries:
        link = str(entry.get("link", "")).strip()
        title = html.unescape(str(entry.get("title", "")).strip())
        if not link or not title:
            continue
        published_at, year = parse_entry_date(entry)
        if year is not None and year < min_year:
            continue

        canonical = link.split("?")[0]
        raw_desc = ""
        if entry.get("content"):
            raw_desc = entry["content"][0].get("value", "")
        if not raw_desc:
            raw_desc = entry.get("summary", "") or entry.get("description", "")
        body = strip_html(str(raw_desc))

        if len(body) < 400:
            full_text = fetch_naver_blog_full_text(canonical)
            if len(full_text) > len(body):
                body = full_text

        tags = [t.get("term", "") for t in entry.get("tags", []) if t.get("term")]
        series = tags[0] if tags else "네이버 블로그"

        items.append(
            RawContent(
                key=f"blog:{canonical}",
                source_type="blog",
                title=title,
                url=canonical,
                published_at=published_at or str(min_year),
                series=series,
                body=body,
            )
        )
    print(f"[Blog] {min_year}년 이후 후보 {len(items)}건 수집")
    return items


def fetch_youtube_transcript(video_id: str) -> str:
    try:
        from youtube_transcript_api import YouTubeTranscriptApi
    except ImportError:
        return ""

    try:
        # youtube-transcript-api >= 1.0
        api = YouTubeTranscriptApi()
        if hasattr(api, "fetch"):
            fetched = api.fetch(video_id, languages=["ko", "ko-KR", "en"])
            return " ".join(getattr(snippet, "text", "").strip() for snippet in fetched).strip()
    except Exception:
        pass

    try:
        # youtube-transcript-api 0.6.x
        transcript = YouTubeTranscriptApi.get_transcript(video_id, languages=["ko", "ko-KR", "en"])
        return " ".join(seg.get("text", "").strip() for seg in transcript).strip()
    except Exception:
        return ""


def fetch_youtube_via_api(channel_id: str, api_key: str, min_year: int) -> list[RawContent]:
    print(f"[YouTube] Data API v3로 채널({channel_id}) 조회 중...")
    # uploads playlist ID는 보통 UC... -> UU...
    uploads_id = "UU" + channel_id[2:] if channel_id.startswith("UC") else channel_id
    resp = requests.get(
        "https://www.googleapis.com/youtube/v3/playlistItems",
        params={
            "part": "snippet",
            "playlistId": uploads_id,
            "maxResults": 25,
            "key": api_key,
        },
        headers={"User-Agent": USER_AGENT},
        timeout=REQUEST_TIMEOUT,
    )
    resp.raise_for_status()
    data = resp.json()

    items: list[RawContent] = []
    for entry in data.get("items", []):
        snippet = entry.get("snippet", {})
        video_id = snippet.get("resourceId", {}).get("videoId", "")
        title = html.unescape(snippet.get("title", "").strip())
        if not video_id or not title or title == "Private video":
            continue
        pub_raw = snippet.get("publishedAt", "")
        published_at = pub_raw[:10] if len(pub_raw) >= 10 else ""
        year = int(pub_raw[:4]) if len(pub_raw) >= 4 and pub_raw[:4].isdigit() else None
        if year is not None and year < min_year:
            continue

        desc = snippet.get("description", "").strip()
        transcript = fetch_youtube_transcript(video_id)
        body = f"[설명]\n{desc}\n\n[자막/대본]\n{transcript}".strip() if transcript else f"[설명]\n{desc}"

        items.append(
            RawContent(
                key=f"youtube:{video_id}",
                source_type="youtube",
                title=title,
                url=f"https://www.youtube.com/watch?v={video_id}",
                published_at=published_at or str(min_year),
                series="하늘우체통TV",
                body=body,
                video_id=video_id,
                has_transcript=bool(transcript),
            )
        )
    print(f"[YouTube] {min_year}년 이후 후보 {len(items)}건 수집 (API)")
    return items


def fetch_youtube_via_rss(channel_id: str, min_year: int) -> list[RawContent]:
    rss_url = f"https://www.youtube.com/feeds/videos.xml?channel_id={channel_id}"
    print(f"[YouTube] RSS 피드 읽는 중: {rss_url}")
    feed = feedparser.parse(rss_url, agent=USER_AGENT)
    items: list[RawContent] = []
    for entry in feed.entries:
        video_id = str(entry.get("yt_videoid", "")).strip()
        title = html.unescape(str(entry.get("title", "")).strip())
        link = str(entry.get("link", f"https://www.youtube.com/watch?v={video_id}")).strip()
        if not video_id or not title:
            continue
        published_at, year = parse_entry_date(entry)
        if year is not None and year < min_year:
            continue

        desc = str(entry.get("summary", "") or entry.get("media_description", "")).strip()
        transcript = fetch_youtube_transcript(video_id)
        body = f"[설명]\n{desc}\n\n[자막/대본]\n{transcript}".strip() if transcript else f"[설명]\n{desc}"

        items.append(
            RawContent(
                key=f"youtube:{video_id}",
                source_type="youtube",
                title=title,
                url=link,
                published_at=published_at or str(min_year),
                series="하늘우체통TV",
                body=body,
                video_id=video_id,
                has_transcript=bool(transcript),
            )
        )
    print(f"[YouTube] {min_year}년 이후 후보 {len(items)}건 수집 (RSS)")
    return items


def extract_qa_with_gemini(
    item: RawContent, api_key: str, model_name: str
) -> list[dict[str, Any]]:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    truncated_body = item.body[:28000]
    transcript_note = ""
    user_prompt = (
        f"출처 유형: {'유튜브 영상' if item.source_type == 'youtube' else '네이버 블로그 글'}\n"
        f"제목: {item.title}\n"
        f"발행일: {item.published_at}\n"
        f"URL: {item.url}"
        f"{transcript_note}\n\n"
        f"--- 원문 시작 ---\n{truncated_body}\n--- 원문 끝 ---"
    )

    import time as _time

    last_err: Exception | None = None
    response = None
    for attempt in range(1, 4):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0.2,
                    response_mime_type="application/json",
                ),
            )
            break
        except Exception as exc:
            last_err = exc
            if "503" in str(exc) or "429" in str(exc) or "UNAVAILABLE" in str(exc):
                if attempt < 3:
                    wait_s = attempt * 10
                    print(f"     [Retry {attempt}/3] 일시적 API 혼잡, {wait_s}초 후 재시도...")
                    _time.sleep(wait_s)
                    continue
            raise
    if response is None and last_err is not None:
        raise last_err

    raw_text = (response.text or "").strip()
    if not raw_text:
        return []
    parsed = json.loads(raw_text)
    qa_items = parsed.get("qaItems", [])
    return qa_items if isinstance(qa_items, list) else []


def next_qa_id(category_id: str, existing_ids: set[str]) -> str:
    prefix = CATEGORY_PREFIX.get(category_id, "qa")
    idx = 1
    while f"{prefix}-{idx:03d}" in existing_ids or f"{prefix}-{idx:02d}" in existing_ids:
        idx += 1
    new_id = f"{prefix}-{idx:03d}"
    existing_ids.add(new_id)
    return new_id


def load_json(path: Path, default: dict[str, Any]) -> dict[str, Any]:
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")


def main() -> int:
    load_dotenv(ROOT_DIR / ".env")
    load_dotenv(ROOT_DIR / ".env.local")

    parser = argparse.ArgumentParser(description="하늘우체통TV 아가페 조직신학 Q&A 자동 동기화")
    parser.add_argument("--dry-run", action="store_true", help="파일을 저장하지 않고 동작만 확인")
    parser.add_argument("--max-items", type=int, default=int(os.getenv("MAX_ITEMS_PER_RUN", "5")))
    parser.add_argument("--touch-sync-time", action="store_true", help="신규 항목이 없어도 마지막 동기화 시각 갱신")
    args = parser.parse_args()

    min_year = int(os.getenv("MIN_PUBLISH_YEAR", "2026"))
    blog_rss = os.getenv("NAVER_BLOG_RSS_URL", "").strip()
    yt_channel_id = os.getenv("YOUTUBE_CHANNEL_ID", "").strip()
    yt_api_key = os.getenv("YOUTUBE_API_KEY", "").strip()
    gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()

    archive = load_json(ARCHIVE_PATH, {})
    if not archive or "items" not in archive:
        print(f"[Error] 아카이브 JSON을 찾을 수 없습니다: {ARCHIVE_PATH}", file=sys.stderr)
        return 1

    processed = load_json(
        PROCESSED_PATH,
        {
            "meta": {
                "description": "이미 Q&A로 처리 완료된 유튜브 영상 및 네이버 블로그 글 ID/URL 목록 (중복 방지용)",
                "lastUpdated": "",
            },
            "items": {},
        },
    )
    processed_map: dict[str, Any] = processed.setdefault("items", {})

    candidates: list[RawContent] = []
    if blog_rss:
        try:
            candidates.extend(fetch_naver_blog_items(blog_rss, min_year))
        except Exception as exc:
            print(f"[Warn] 블로그 수집 실패: {exc}", file=sys.stderr)

    if yt_channel_id:
        try:
            if yt_api_key:
                candidates.extend(fetch_youtube_via_api(yt_channel_id, yt_api_key, min_year))
            else:
                candidates.extend(fetch_youtube_via_rss(yt_channel_id, min_year))
        except Exception as exc:
            print(f"[Warn] 유튜브 수집 실패: {exc}", file=sys.stderr)

    new_candidates = [c for c in candidates if c.key not in processed_map]
    print(f"[Sync] 전체 후보 {len(candidates)}건 중 미처리 신규 {len(new_candidates)}건")

    if not new_candidates:
        if args.touch_sync_time and not args.dry_run:
            archive["meta"]["lastSyncedAt"] = now_kst_iso()
            save_json(ARCHIVE_PATH, archive)
            print("[Sync] 신규 항목 없음. lastSyncedAt만 갱신했습니다.")
        else:
            print("[Sync] 변경 사항 없음. 종료합니다.")
        return 0

    if not gemini_api_key:
        print("[Error] GEMINI_API_KEY가 설정되지 않아 Q&A 추출을 진행할 수 없습니다.", file=sys.stderr)
        return 1

    existing_ids = {item["id"] for item in archive["items"]}
    existing_questions = {item["question"].strip().lower() for item in archive["items"]}
    synced_iso = now_kst_iso()
    today_str = synced_iso[:10]

    added_qa_count = 0
    processed_count = 0
    newly_added_items: list[dict[str, Any]] = []

    for content in new_candidates[: args.max_items]:
        print(f"  -> 처리 중: [{content.source_type}] {content.title}")
        min_body_len = 150 if not content.has_transcript else 80
        if len(content.body.strip()) < min_body_len:
            print("     본문이 너무 짧아 건너뜁니다 (processed로 기록).")
            processed_map[content.key] = {
                "type": content.source_type,
                "title": content.title,
                "url": content.url,
                "publishedAt": content.published_at,
                "processedAt": synced_iso,
                "qaIds": [],
                "skippedReason": "body_too_short",
            }
            processed_count += 1
            continue

        try:
            extracted = extract_qa_with_gemini(content, gemini_api_key, gemini_model)
        except Exception as exc:
            print(f"     [Warn] AI 추출 실패 (다음 실행 시 재시도): {exc}", file=sys.stderr)
            continue

        created_ids: list[str] = []
        pub_year = int(content.published_at[:4]) if content.published_at[:4].isdigit() else min_year

        for raw_qa in extracted:
            cat_id = str(raw_qa.get("categoryId", "")).strip()
            needs_review = bool(raw_qa.get("needsReview", False))
            review_reason = str(raw_qa.get("reviewReason", "")).strip()

            if cat_id not in CATEGORY_MAP:
                cat_id = "prolegomena"
                needs_review = True
                review_reason = (review_reason + " / 카테고리 자동 보정 필요").strip(" /")

            question = str(raw_qa.get("question", "")).strip()
            summary = str(raw_qa.get("summary", "")).strip()
            paragraphs = [str(p).strip() for p in raw_qa.get("answerParagraphs", []) if str(p).strip()]
            if not question or not paragraphs:
                continue
            if question.lower() in existing_questions:
                continue

            qa_id = next_qa_id(cat_id, existing_ids)
            existing_questions.add(question.lower())
            created_ids.append(qa_id)

            source_entry: dict[str, Any] = {
                "type": content.source_type,
                "year": pub_year,
                "series": content.series,
                "title": content.title,
                "url": content.url,
            }
            if content.video_id:
                source_entry["videoId"] = content.video_id

            qa_record: dict[str, Any] = {
                "id": qa_id,
                "categoryId": cat_id,
                "category": CATEGORY_MAP[cat_id],
                "question": question,
                "summary": summary or paragraphs[0][:140],
                "answerParagraphs": paragraphs,
                "scriptures": [str(s).strip() for s in raw_qa.get("scriptures", []) if str(s).strip()],
                "keywords": [str(k).strip() for k in raw_qa.get("keywords", []) if str(k).strip()],
                "sources": [source_entry],
                "sourceTitle": content.title,
                "sourceUrl": content.url,
                "publishedAt": content.published_at,
                "addedAt": synced_iso,
                "updatedAt": today_str,
                "needsReview": needs_review,
            }
            if review_reason:
                qa_record["reviewReason"] = review_reason

            sub_quote = raw_qa.get("subQuote")
            if isinstance(sub_quote, dict) and sub_quote.get("text") and sub_quote.get("author"):
                qa_record["subQuote"] = {
                    "text": str(sub_quote["text"]).strip(),
                    "author": str(sub_quote["author"]).strip(),
                    "note": str(sub_quote.get("note", "")).strip() or "원문에서 인용된 보조 문구",
                }

            newly_added_items.append(qa_record)
            added_qa_count += 1

        processed_map[content.key] = {
            "type": content.source_type,
            "title": content.title,
            "url": content.url,
            "publishedAt": content.published_at,
            "processedAt": synced_iso,
            "qaIds": created_ids,
        }
        processed_count += 1
        print(f"     -> Q&A {len(created_ids)}건 추출 완료")

    if args.dry_run:
        print(f"[Dry-Run] 처리 대상 {processed_count}건, 추출 Q&A {added_qa_count}건 (저장 생략)")
        return 0

    if processed_count > 0 or added_qa_count > 0:
        # 최신 Q&A가 상단에 보이도록 앞에 병합
        archive["items"] = newly_added_items + archive["items"]
        archive["meta"]["lastSyncedAt"] = synced_iso
        archive["meta"]["lastUpdated"] = today_str
        processed["meta"]["lastUpdated"] = synced_iso

        save_json(ARCHIVE_PATH, archive)
        save_json(PROCESSED_PATH, processed)
        print(f"[Done] 소스 {processed_count}건 기록, 신규 Q&A {added_qa_count}건 병합 완료!")
    else:
        print("[Done] 저장할 변경 사항이 없습니다.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
