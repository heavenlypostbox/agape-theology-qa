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

// Bidirectional theologian alias groups (handles Korean/English transliterations,
// historical spelling variants, short last names, and common typos)
const THEOLOGIAN_ALIAS_GROUPS: string[][] = [
  ["아우구스티누스", "어거스틴", "아우구스틴", "오거스틴", "성아우구스티누스", "성어거스틴", "augustine", "augustineofhippo"],
  ["찰스스펄전", "챨스스펄전", "찰스스펄젼", "챨스스펄젼", "스펄전", "스펄젼", "스펄진", "spurgeon", "charlesspurgeon", "charleshspurgeon"],
  ["존칼빈", "장칼뱅", "칼빈", "칼뱅", "캘빈", "깔뱅", "깔빈", "calvin", "johncalvin"],
  ["마르틴루터", "마틴루터", "루터", "luther", "martinluther"],
  ["cs루이스", "씨에스루이스", "루이스", "클라이브루이스", "cslewis", "lewis"],
  ["팀켈러", "티모시켈러", "티모씨켈러", "켈러", "timkeller", "timothykeller", "keller"],
  ["마틴로이드존스", "마르틴로이드존스", "로이드존스", "로이드죤스", "lloydjones", "martynlloydjones"],
  ["조나단에드워즈", "조너선에드워즈", "요나단에드워즈", "조나단에드워드", "에드워즈", "에드워드", "jonathanedwards", "edwards"],
  ["디트리히본회퍼", "디트리히본훼퍼", "본회퍼", "본훼퍼", "bonhoeffer", "dietrichbonhoeffer"],
  ["헤르만바빙크", "허만바빙크", "바빙크", "바빈크", "bavinck", "hermanbavinck"],
  ["ji패커", "제이아이패커", "제임스패커", "패커", "팩커", "packer", "jipacker"],
  ["rc스프로울", "알씨스프로울", "스프로울", "스프라울", "스프롤", "sproul", "rcsproul"],
  ["da카슨", "디에이카슨", "도널드카슨", "카슨", "carson", "dacarson"],
  ["존파이퍼", "죤파이퍼", "파이퍼", "johnpiper", "piper"],
  ["존스토트", "죤스토트", "존스톳", "스토트", "스톳", "johnstott", "stott"],
  ["존오웬", "존오우엔", "오웬", "오우엔", "johnowen", "owen"],
  ["존번연", "존버니언", "번연", "버니언", "johnbunyan", "bunyan"],
  ["존뉴턴", "존뉴튼", "뉴턴", "뉴튼", "johnnewton", "newton"],
  ["존머레이", "존머리", "johnmurray"],
  ["존더럼", "존더햄", "더럼", "johndurham", "durham"],
  ["데인오틀런드", "데인오틀랜드", "오틀런드", "오틀랜드", "ortlund", "daneortlund"],
  ["싱클레어퍼거슨", "싱클레어퍼규슨", "퍼거슨", "ferguson", "sinclairferguson", "sinclairbferguson"],
  ["게할더스보스", "게르하르두스보스", "게할두스보스", "보스", "geerhardusvos", "vos"],
  ["유진피터슨", "피터슨", "eugenepeterson", "eugenehpeterson", "peterson"],
  ["크리스토퍼라이트", "크리스라이트", "라이트", "christopherwright", "christopherjhwright", "wright"],
  ["폴트립", "폴데이비드트립", "트립", "paultripp", "pauldavidtripp", "tripp"],
  ["마이클리브스", "마이클리브즈", "리브스", "michaelreeves", "reeves"],
  ["마이클호튼", "마이클호턴", "호튼", "호턴", "michaelhorton", "horton"],
  ["aw토저", "에이더블유토저", "토저", "토져", "tozer", "awtozer"],
  ["bb워필드", "벤자민워필드", "워필드", "warfield", "bbwarfield"],
  ["gk빌", "그레고리비일", "그레고리빌", "비일", "gkbeale", "beale"],
  ["jc라일", "제이씨라일", "라일", "jcryle", "ryle"],
  ["ff브루스", "브루스", "ffbruce", "bruce"],
  ["fb마이어", "마이어", "fbmeyer", "meyer"],
  ["rt프란스", "rt프랑스", "프란스", "프랑스", "rtfrance", "france"],
  ["고든웬함", "고든웬햄", "웬함", "웬햄", "gordonwenham", "gordonjwenham", "wenham"],
  ["고든피", "gordonfee", "gordondfee"],
  ["리처드백스터", "리차드백스터", "백스터", "richardbaxter", "baxter"],
  ["리처드십스", "리차드십스", "십스", "richardsibbes", "sibbes"],
  ["리처드보컴", "리차드보컴", "보컴", "보캄", "richardbauckham", "bauckham"],
  ["매튜헨리", "매슈헨리", "마태헨리", "헨리", "matthewhenry", "henry"],
  ["아더핑크", "아서핑크", "핑크", "arthurpink", "pink"],
  ["앤드류머레이", "앤드루머레이", "앤드류머리", "andrewmurray"],
  ["앤드류보나", "앤드루보나", "보나", "andrewbonar", "andrewabonar", "bonar"],
  ["앤소니후크마", "앤서니후크마", "안소니후크마", "후크마", "hoekema", "anthonyhoekema", "anthonyahoekema"],
  ["에드먼드클라우니", "에드문드클라우니", "클라우니", "clowney", "edmundclowney", "edmundpclowney"],
  ["오팔머로버트슨", "오팔로버트슨", "팔머로버트슨", "로버트슨", "palmerrobertson", "opalmerrobertson", "robertson"],
  ["안셀무스", "안셀름", "안셀모", "anselm", "anselmus", "anselmofcanterbury"],
  ["이레네우스", "이레니우스", "이레네오", "irenaeus", "irenaeusoflions", "irenaeusoflyons"],
  ["쇠렌키르케고르", "키르케고르", "키르케고어", "키에르케고르", "키에르케고어", "kierkegaard", "sorenkierkegaard"],
  ["위르겐몰트만", "몰트만", "moltmann", "jurgenmoltmann"],
  ["안데르스니그렌", "안드레스니그렌", "니그렌", "nygren"],
  ["아브라함헤쉘", "아브라함헤셸", "헤쉘", "헤셸", "heschel"],
  ["워치만니", "워치맨니", "니토셩", "watchmannee"],
  ["짐엘리엇", "짐엘리옷", "엘리엇", "jimelliot"],
  ["찰스핫지", "챨스핫지", "찰스호지", "핫지", "호지", "charleshodge", "hodge"],
  ["프란시스쉐퍼", "프랜시스쉐퍼", "프란시스셰퍼", "쉐퍼", "셰퍼", "schaeffer", "francisschaeffer", "francisaschaeffer"],
  ["필립라이큰", "필립라이켄", "라이큰", "라이켄", "ryken", "philipryken", "philipgrahamryken"],
  ["제리브리지스", "제리브릿지스", "브리지스", "브릿지스", "jerrybridges", "bridges"],
  ["조지엘든래드", "조지래드", "래드", "georgeladd", "georgeeldonladd", "ladd"],
  ["브루스월키", "브루스왈키", "월키", "왈키", "waltke", "brucewaltke", "brucekwaltke"],
  ["브레바드차일즈", "차일즈", "childs", "brevardchilds", "brevardschilds"],
  ["토드빌링스", "빌링스", "toddbillings", "jtoddbillings", "billings"],
  ["토마스찰머스", "토머스찰머스", "찰머스", "챨머스", "chalmers", "thomaschalmers"],
  ["이안듀기드", "이언듀기드", "듀기드", "duguid", "iainduguid", "iainmduguid"],
  ["도널드휘트니", "도날드휘트니", "휘트니", "whitney", "donaldwhitney", "donaldswhitney"],
  ["그레샴메이첸", "그레셤메이첸", "j그레샴메이첸", "메이첸", "메이천", "machen", "jgreshammachen", "greshammachen"],
  ["알렉모티어", "모티어", "motyer", "alecmotyer"],
  ["윌리엄거널", "거널", "gurnall", "williamgurnall"],
  ["윌리엄레인", "레인", "williamlane", "williamllane"],
  ["폴바넷", "바넷", "paulbarnett", "barnett"],
  ["콜린크루즈", "크루즈", "colinkruse", "colingkruse", "kruse"],
  ["데니스콜", "r데니스콜", "denniscole", "rdenniscole"],
  ["데이비드가랜드", "가랜드", "garland", "davidgarland", "davidegarland"],
  ["제이스클라", "스클라", "jaysklar", "sklar"],
  ["제임스스미스", "제임스ka스미스", "jameskasmith"],
  ["레이먼드브라운", "레이몬드브라운", "raymondbrown"],
  ["웨스트민스터", "웨스트민스터소요리문답", "웨스트민스터신앙고백서", "웨민", "소요리문답", "westminster"],
  ["하이델베르크", "하이델베르그", "하이델베르크요리문답", "요리문답", "heidelberg"],
];

function compactText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\s.·,()[\]{}'"“”‘’\-_/\\]/g, "")
    .replace(/ø/g, "o")
    .replace(/ü/g, "u");
}

/**
 * Normalizes commonly confused Korean loanword vowels/palatalizations:
 * - ㅐ ↔ ㅔ, ㅒ ↔ ㅖ
 * - ㅚ ↔ ㅙ ↔ ㅞ (e.g., 본회퍼 ↔ 본훼퍼)
 * - ㅈ/ㅊ + ㅑ/ㅕ/ㅛ/ㅠ → ㅈ/ㅊ + ㅏ/ㅓ/ㅗ/ㅜ (e.g., 챨스스펄젼 → 찰스스펄전, 죤 → 존, 토져 → 토저)
 */
function normalizeHangulPhonetic(input: string): string {
  const base = compactText(input);
  let out = "";
  for (let i = 0; i < base.length; i++) {
    const code = base.charCodeAt(i);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const cho = Math.floor(offset / 588);
      let jung = Math.floor((offset % 588) / 28);
      const jong = offset % 28;

      // Vowel equivalences
      if (jung === 5) jung = 1; // ㅔ → ㅐ
      else if (jung === 7) jung = 3; // ㅖ → ㅒ
      else if (jung === 10 || jung === 15) jung = 11; // ㅙ, ㅞ → ㅚ

      // Palatalized vowels after ㅈ(12), ㅉ(13), ㅊ(14)
      if (cho === 12 || cho === 13 || cho === 14) {
        if (jung === 2) jung = 0; // ㅑ → ㅏ (챨 → 찰)
        else if (jung === 3) jung = 1; // ㅒ → ㅐ
        else if (jung === 6) jung = 4; // ㅕ → ㅓ (젼 → 전, 져 → 저)
        else if (jung === 12) jung = 8; // ㅛ → ㅗ (죤 → 존)
        else if (jung === 17) jung = 13; // ㅠ → ㅜ
      }

      out += String.fromCharCode(0xac00 + cho * 588 + jung * 28 + jong);
    } else {
      out += base[i];
    }
  }
  return out;
}

// Precompute phonetic lookup index for all theologian alias groups
const THEOLOGIAN_PHONETIC_GROUPS: string[][] = THEOLOGIAN_ALIAS_GROUPS.map((group) =>
  Array.from(new Set(group.map((name) => normalizeHangulPhonetic(name))))
);

function getTheologianAliases(queryCompactOrTerm: string): string[] {
  const phon = normalizeHangulPhonetic(queryCompactOrTerm);
  if (phon.length < 2) return [];
  const results = new Set<string>();
  for (const group of THEOLOGIAN_PHONETIC_GROUPS) {
    const hit = group.some(
      (alias) =>
        alias === phon ||
        (phon.length >= 2 && alias.includes(phon)) ||
        (alias.length >= 2 && phon.includes(alias))
    );
    if (hit) {
      for (const alias of group) results.add(alias);
    }
  }
  return Array.from(results);
}

/** Fast bounded Levenshtein distance (returns maxDist + 1 if exceeded) */
function boundedEditDistance(a: string, b: string, maxDist: number): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

function fuzzyMatchesAuthor(queryPhon: string, authorTokensPhon: string[]): boolean {
  if (queryPhon.length < 3) return false;
  const maxDist = queryPhon.length >= 5 ? 2 : 1;
  for (const token of authorTokensPhon) {
    if (token.length < 2) continue;
    if (token === queryPhon || token.includes(queryPhon) || queryPhon.includes(token)) {
      return true;
    }
    if (boundedEditDistance(queryPhon, token, maxDist) <= maxDist) {
      return true;
    }
  }
  return false;
}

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
  const compactQuery = compactText(normalizedQuery);
  const phoneticQuery = normalizeHangulPhonetic(normalizedQuery);
  const queryTheologianAliases = getTheologianAliases(normalizedQuery);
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

    const quoteAuthorRaw = item.subQuote?.author ?? "";
    const quoteNoteRaw = item.subQuote?.note ?? "";
    const quoteBodyRaw = item.subQuote?.text ?? "";

    const quoteAuthorText = quoteAuthorRaw.toLowerCase();
    const quoteNoteText = quoteNoteRaw.toLowerCase();
    const quoteBodyText = quoteBodyRaw.toLowerCase();

    // Build phonetic tokens for the theologian author (full string + Korean part + English part + individual words)
    const authorKoreanPart = quoteAuthorRaw.split("(")[0] ?? "";
    const authorEnglishPart = quoteAuthorRaw.match(/\(([^)]+)\)/)?.[1] ?? "";
    const authorPhonTokens = Array.from(
      new Set(
        [
          normalizeHangulPhonetic(quoteAuthorRaw),
          normalizeHangulPhonetic(authorKoreanPart),
          normalizeHangulPhonetic(authorEnglishPart),
          ...authorKoreanPart
            .split(/\s+/)
            .map((w) => normalizeHangulPhonetic(w))
            .filter((w) => w.length >= 2),
          ...authorEnglishPart
            .split(/\s+/)
            .map((w) => normalizeHangulPhonetic(w))
            .filter((w) => w.length >= 3),
        ].filter(Boolean)
      )
    );
    const authorPhonJoined = normalizeHangulPhonetic(quoteAuthorRaw);
    const notePhonJoined = normalizeHangulPhonetic(quoteNoteRaw);

    const allCompact = `${qText} ${kwText} ${sText} ${srcText} ${quoteAuthorText} ${quoteNoteText}`.replace(
      /\s+/g,
      ""
    );

    let score = 0;
    const matchedTerms: string[] = [];
    let directTermHits = 0;
    let wholeQueryAuthorMatched = false;

    // 1. Exact phrase / whole-query theologian alias & phonetic match
    if (normalizedQuery.length >= 2) {
      if (qText.includes(normalizedQuery) || kwText.includes(normalizedQuery)) {
        score += 12;
      } else if (compactQuery.length >= 2 && allCompact.includes(compactQuery)) {
        score += 8;
      } else if (
        sText.includes(normalizedQuery) ||
        aText.includes(normalizedQuery) ||
        quoteBodyText.includes(normalizedQuery)
      ) {
        score += 5;
      }

      // Check full-query theologian match (handles "챨스스펄전", "아우구스티누스", "장 칼뱅", "본훼퍼", "바빙그", etc.)
      if (authorPhonJoined) {
        const aliasHit =
          queryTheologianAliases.length > 0 &&
          queryTheologianAliases.some(
            (alias) =>
              authorPhonJoined.includes(alias) ||
              authorPhonTokens.some((t) => t === alias)
          );
        const phoneticDirectHit =
          phoneticQuery.length >= 2 && authorPhonJoined.includes(phoneticQuery);
        const fuzzyHit =
          !aliasHit &&
          !phoneticDirectHit &&
          fuzzyMatchesAuthor(phoneticQuery, authorPhonTokens);

        if (aliasHit || phoneticDirectHit) {
          score += 14;
          wholeQueryAuthorMatched = true;
        } else if (fuzzyHit) {
          score += 10;
          wholeQueryAuthorMatched = true;
        }
      }

      // Also match theologian book titles without spacing (e.g. "하나님을아는지식", "온유하고겸손하니")
      if (phoneticQuery.length >= 3 && notePhonJoined.includes(phoneticQuery)) {
        score += 9;
      }
    }

    for (const term of extractedTerms) {
      const termPhon = normalizeHangulPhonetic(term);
      let termScore = 0;
      if (kwText.includes(term)) termScore += 7;
      if (qText.includes(term)) termScore += 6;
      if (scText.includes(term)) termScore += 4;
      if (srcText.includes(term)) termScore += 3.5;
      if (sText.includes(term)) termScore += 3;
      if (aText.includes(term)) termScore += 1.5;
      if (quoteNoteText.includes(term) || (termPhon.length >= 2 && notePhonJoined.includes(termPhon))) {
        termScore += 5;
      }
      if (quoteBodyText.includes(term)) termScore += 2;

      // Theologian author match per term (exact, phonetic, alias, or 1-edit typo)
      if (authorPhonJoined && termPhon.length >= 2) {
        const termAliases = getTheologianAliases(term);
        const termAuthorExactOrAlias =
          authorPhonJoined.includes(termPhon) ||
          termAliases.some(
            (alias) =>
              authorPhonJoined.includes(alias) ||
              authorPhonTokens.some((t) => t === alias)
          );
        if (termAuthorExactOrAlias) {
          termScore += 11;
        } else if (fuzzyMatchesAuthor(termPhon, authorPhonTokens)) {
          termScore += 7;
        }
      }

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

    // If the whole query matched a theologian (e.g. "찰스 스펄전" where "찰스" alone isn't a standalone alias),
    // treat all extracted terms as matched cleanly.
    if (wholeQueryAuthorMatched && matchedTerms.length === 0) {
      matchedTerms.push(...extractedTerms);
      directTermHits = extractedTerms.length;
    }

    if (score > 0 && matchedTerms.length > 0) {
      // Coverage multiplier: strongly reward matching more of the extracted terms
      const coverage =
        extractedTerms.length > 0 ? matchedTerms.length / extractedTerms.length : 1;
      const finalScore = score * (0.6 + 0.8 * coverage);
      const isApproximate =
        !wholeQueryAuthorMatched &&
        extractedTerms.length > 0 &&
        directTermHits < extractedTerms.length;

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
