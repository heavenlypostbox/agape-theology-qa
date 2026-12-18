import type { TheologyQaItem } from "@/types/theology";

export interface SearchMatch {
  item: TheologyQaItem;
  score: number;
  matchedTerms: string[];
  isApproximate: boolean;
}

export interface SearchResult {
  matches: SearchMatch[];
  extractedTerms: string[];
  hasApproximateOnly: boolean;
}

const STOPWORDS = new Set([
  "왜",
  "어떻게",
  "무엇",
  "무슨",
  "뭐",
  "뭔가",
  "어떤",
  "어느",
  "언제",
  "어디",
  "누가",
  "누구",
  "정말",
  "진짜",
  "혹시",
  "제가",
  "내가",
  "나는",
  "저는",
  "나의",
  "저의",
  "우리",
  "우리가",
  "우리는",
  "우리의",
  "사람",
  "사람이",
  "사람은",
  "사람들",
  "그냥",
  "너무",
  "계속",
  "자꾸",
  "매번",
  "항상",
  "과연",
  "다시",
  "또",
  "좀",
  "다",
  "모든",
  "모두",
  "대해",
  "대해서",
  "대한",
  "관해",
  "관한",
  "관련",
  "관련된",
  "알고",
  "싶어요",
  "싶습니다",
  "궁금",
  "궁금해요",
  "궁금합니다",
  "알려주세요",
  "알려줘",
  "설명해",
  "설명해주세요",
  "설명",
  "주세요",
  "줘",
  "인가요",
  "인가",
  "인지",
  "일까요",
  "할까요",
  "될까요",
  "하나요",
  "있나요",
  "없나요",
  "있을까요",
  "없을까요",
  "건가요",
  "것인가요",
  "거예요",
  "입니다",
  "합니다",
  "됩니다",
  "있어요",
  "없어요",
  "같아요",
  "보면",
  "때",
  "위해",
  "위해서",
  "통해",
  "통해서",
  "안에서",
  "속에서",
  "때문",
  "이유",
  "뜻",
  "의미",
]);

// Longest suffixes first so multi-char particles/endings strip cleanly
const SUFFIXES = [
  "이시라면",
  "이라면",
  "이신가요",
  "인가요",
  "일까요",
  "할까요",
  "될까요",
  "하나요",
  "하시나요",
  "하셨나요",
  "하셨을까",
  "하셨을까요",
  "있을까요",
  "없을까요",
  "건가요",
  "것인가요",
  "습니까",
  "습니다",
  "입니다",
  "합니다",
  "됩니다",
  "에서",
  "에게",
  "께서는",
  "께서",
  "으로",
  "로서",
  "로써",
  "부터",
  "까지",
  "처럼",
  "보다",
  "마다",
  "조차",
  "마저",
  "밖에",
  "이라",
  "이면",
  "하면",
  "해도",
  "해서",
  "하고",
  "하는",
  "되는",
  "인지",
  "인데",
  "나요",
  "가요",
  "까요",
  "세요",
  "어요",
  "아요",
  "네요",
  "니다",
  "은",
  "는",
  "이",
  "가",
  "을",
  "를",
  "의",
  "에",
  "로",
  "와",
  "과",
  "도",
  "만",
  "나",
  "야",
  "요",
  "죠",
  "면",
];

// Domain synonyms / expansion map (strictly for matching user phrasing to archive terms)
const SYNONYMS: Record<string, string[]> = {
  홍수: ["노아", "방주", "대홍수"],
  노아: ["홍수", "방주", "대홍수"],
  취소: ["구원의확신", "확신", "불안"],
  돈: ["십일조", "물질", "재정", "청지기"],
  헌금: ["십일조", "물질", "재정"],
  재물: ["십일조", "물질", "재정"],
  큐티: ["묵상", "말씀묵상"],
  성경공부: ["성경읽기", "통독", "묵상"],
  통독: ["성경읽기", "모세오경", "서신서"],
  마귀: ["사탄", "영적전투"],
  악마: ["사탄", "영적전투"],
  귀신: ["사탄", "영적전투"],
  우울: ["감정", "우울감", "죄책감", "고통"],
  힘들: ["고난", "고통", "슬픔", "위로"],
  아프: ["고난", "고통", "슬픔"],
  천국: ["하나님나라", "새하늘과새땅"],
  지옥불: ["지옥", "소멸하는불"],
  자책: ["죄책감", "정죄"],
  죄책: ["죄책감", "정죄"],
  열등감: ["자기비하", "정체성"],
  비교: ["자기비하", "정체성"],
  용납: ["용서", "은혜", "아가페"],
  구원받: ["구원", "확신"],
  죽이: ["심판", "멸망", "진멸", "홍수"],
  죽음: ["사망", "부활", "십자가"],
  벌: ["심판", "정죄", "인과응보"],
  저주: ["정죄", "심판", "발람"],
  복: ["축복", "은혜", "언약"],
  예수: ["예수님", "그리스도", "십자가"],
  주님: ["예수님", "하나님", "그리스도"],
  성령: ["성령님", "내주", "충만"],
};

function stripSuffix(token: string): string {
  let current = token;
  // Run up to 2 passes for stacked Korean endings (e.g. "하나님께서는")
  for (let pass = 0; pass < 2; pass++) {
    let changed = false;
    for (const suffix of SUFFIXES) {
      if (current.length > suffix.length + 1 && current.endsWith(suffix)) {
        current = current.slice(0, -suffix.length);
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }
  return current;
}

export function extractSearchTerms(rawQuery: string): string[] {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/[?!.,~'"“”‘’()[\]{}:;/\\|@#$%^&*+=<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return [];

  const rawTokens = cleaned.split(" ").filter(Boolean);
  const terms: string[] = [];
  const seen = new Set<string>();

  for (const raw of rawTokens) {
    if (STOPWORDS.has(raw)) continue;
    const stemmed = stripSuffix(raw);
    const candidate = stemmed.length >= 2 ? stemmed : raw;
    if (candidate.length < 1 || STOPWORDS.has(candidate)) continue;
    // Skip single-character Korean particles/filler unless the entire query is 1 token
    if (rawTokens.length > 1 && candidate.length === 1 && /[가-힣]/.test(candidate)) {
      continue;
    }
    if (!seen.has(candidate)) {
      seen.add(candidate);
      terms.push(candidate);
    }
  }

  // Fallback: if stopword filtering stripped everything, keep non-empty tokens >= 2 chars
  if (terms.length === 0) {
    for (const raw of rawTokens) {
      if (raw.length >= 2 && !seen.has(raw)) {
        seen.add(raw);
        terms.push(raw);
      }
    }
  }

  return terms;
}

function getExpandedTerms(term: string): string[] {
  const expanded = new Set<string>();
  if (SYNONYMS[term]) {
    for (const s of SYNONYMS[term]) expanded.add(s.toLowerCase());
  }
  for (const [key, vals] of Object.entries(SYNONYMS)) {
    if (term.length >= 2 && (term.includes(key) || (key.length >= 2 && key.includes(term)))) {
      for (const s of vals) expanded.add(s.toLowerCase());
    }
  }
  expanded.delete(term);
  return Array.from(expanded);
}

function extractBigrams(term: string): string[] {
  if (term.length < 4 || !/^[가-힣]+$/.test(term)) return [];
  const grams: string[] = [];
  for (let i = 0; i <= term.length - 2; i++) {
    grams.push(term.slice(i, i + 2));
  }
  return grams;
}

export function searchQaItems(
  items: TheologyQaItem[],
  rawQuery: string
): SearchResult {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      matches: items.map((item) => ({
        item,
        score: 0,
        matchedTerms: [],
        isApproximate: false,
      })),
      extractedTerms: [],
      hasApproximateOnly: false,
    };
  }

  const normalizedQuery = trimmed.toLowerCase().replace(/\s+/g, " ");
  const compactQuery = normalizedQuery.replace(/\s+/g, "");
  const extractedTerms = extractSearchTerms(trimmed);

  const matches: SearchMatch[] = [];

  for (const item of items) {
    const qText = item.question.toLowerCase();
    const sText = item.summary.toLowerCase();
    const aText = item.answerParagraphs.join(" ").toLowerCase();
    const kwText = item.keywords.join(" ").toLowerCase();
    const scText = item.scriptures.join(" ").toLowerCase();
    const srcText = [
      item.category,
      item.sourceTitle,
      ...item.sources.map((s) => `${s.title} ${s.series}`),
    ]
      .join(" ")
      .toLowerCase();
    const allCompact = `${qText} ${kwText} ${sText} ${srcText}`.replace(/\s+/g, "");

    let score = 0;
    const matchedTerms: string[] = [];
    let directTermHits = 0;

    // Exact phrase bonus
    if (normalizedQuery.length >= 2) {
      if (qText.includes(normalizedQuery) || kwText.includes(normalizedQuery)) {
        score += 12;
      } else if (compactQuery.length >= 2 && allCompact.includes(compactQuery)) {
        score += 8;
      } else if (sText.includes(normalizedQuery) || aText.includes(normalizedQuery)) {
        score += 5;
      }
    }

    for (const term of extractedTerms) {
      let termScore = 0;
      if (kwText.includes(term)) termScore += 7;
      if (qText.includes(term)) termScore += 6;
      if (scText.includes(term)) termScore += 4;
      if (srcText.includes(term)) termScore += 3.5;
      if (sText.includes(term)) termScore += 3;
      if (aText.includes(term)) termScore += 1.5;

      if (termScore > 0) {
        score += termScore;
        directTermHits += 1;
        matchedTerms.push(term);
        continue;
      }

      // Synonym expansion (approximate)
      const syns = getExpandedTerms(term);
      let synHit = false;
      for (const syn of syns) {
        if (kwText.includes(syn) || qText.includes(syn)) {
          score += 3.5;
          synHit = true;
          break;
        }
        if (sText.includes(syn) || aText.includes(syn)) {
          score += 1.5;
          synHit = true;
          break;
        }
      }
      if (synHit) {
        matchedTerms.push(term);
        continue;
      }

      // 2-char bigram fallback for long compound Hangul words (e.g. "구원확신")
      const bigrams = extractBigrams(term);
      if (bigrams.length > 0) {
        let bgHits = 0;
        for (const bg of bigrams) {
          if (qText.includes(bg) || kwText.includes(bg) || srcText.includes(bg)) {
            bgHits += 1;
          }
        }
        if (bgHits >= 2 || bgHits / bigrams.length >= 0.5) {
          score += 1.2 * bgHits;
          matchedTerms.push(term);
        }
      }
    }

    if (score > 0 && matchedTerms.length > 0) {
      // Coverage multiplier: strongly reward matching more of the extracted terms
      const coverage =
        extractedTerms.length > 0 ? matchedTerms.length / extractedTerms.length : 1;
      const finalScore = score * (0.6 + 0.8 * coverage);
      const isApproximate =
        extractedTerms.length > 0 && directTermHits < extractedTerms.length;

      // For multi-word natural-language queries, require at least meaningful score
      if (extractedTerms.length >= 4 && matchedTerms.length === 1 && finalScore < 4.5) {
        continue;
      }

      matches.push({
        item,
        score: finalScore,
        matchedTerms,
        isApproximate,
      });
    }
  }

  matches.sort((a, b) => b.score - a.score);

  const hasApproximateOnly =
    matches.length > 0 && matches.every((m) => m.isApproximate);

  return {
    matches,
    extractedTerms,
    hasApproximateOnly,
  };
}
