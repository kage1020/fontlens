import type { Language, SampleContext } from "@/types/font";

type PresetMatrix = Record<Language, Record<SampleContext, string>>;

export const LANGUAGE_LABELS: Record<Language, string> = {
  mixed: "日英 混在",
  ja: "日本語",
  en: "English",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁體中文",
  ko: "한국어",
  de: "Deutsch",
};

export const CONTEXT_LABELS: Record<SampleContext, string> = {
  display: "Display / 見出し",
  body: "Body / 本文",
  ui: "UI テキスト",
  code: "Code",
};

const CODE_SAMPLE_JS = `// OpenType ligatures: => != === !== <= >= -> |>
function render(fonts: Font[]): number {
  const total = fonts.filter((f) => f.loaded).length;
  return total >= 0 ? total : -1;
}
const flags = { zero: 0, one: 1, lI: "Il1|", oO: "oO0" };`;

const CODE_SAMPLE_JA = `// 日本語コメントを含むコードサンプル
// 合字・等幅・数字の視認性を確認
function 合計(値段: number[]): number {
  return 値段.reduce((和, v) => 和 + v, 0);
}
const 定数 = { 税率: 0.10, 上限: 999_999 };`;

export const PRESETS: PresetMatrix = {
  mixed: {
    display: "FontLens — 書体の違いを、一目で。",
    body:
      "フォントは情報の呼吸。Readability matters — especially when 日本語と English が同じ段落に混在するとき。" +
      "文字の高さや字間、かなと英字のベースラインの揃い方で、印象は大きく変わります。" +
      " Compare at 14px/16px/20px, then review 1.5/1.7 line-height. “最適” は読者の環境で決まる。",
    ui: "ログイン / Sign in ・ 設定 Settings ・ 保存する Save ・ キャンセル Cancel ・ 2025/04/20 12:34 ・ ¥1,280 / $9.99",
    code: CODE_SAMPLE_JS,
  },
  ja: {
    display: "書体は、文章の声。",
    body:
      "あらゆる画面で読まれる本文には、静かな実力が必要です。" +
      "ひらがな・カタカナ・漢字・約物（「」、。・）・長音ー・濁点゛半濁点゜が、同じ重心で並ぶこと。" +
      "数字 0123456789 と英字 ABCabc の混植も、違和感なく一枚の帯になるか。" +
      "見出し 24px、本文 16px、注記 12px — 3 サイズを同時に検証しましょう。",
    ui: "ホーム / 検索 / 通知 / プロフィール ・ 新規作成 ・ 並び替え ・ 詳細を見る ・ 2025年4月20日 14:05 ・ ¥3,480",
    code: CODE_SAMPLE_JA,
  },
  en: {
    display: "The quick brown fox jumps over the lazy dog.",
    body:
      "Typography is the art of arranging type to make written language legible, readable, and appealing when displayed. " +
      "Pack my box with five dozen liquor jugs. Sphinx of black quartz, judge my vow. " +
      "The numbers 0123456789 should align with letters ABCabc at 14px, 16px, and 20px. " +
      "Tight leading (1.3) versus airy (1.7) changes the texture of a column.",
    ui: "Home · Search · Notifications · Settings · Profile · New · Sort · 12:34 PM · $9.99 · 42%",
    code: CODE_SAMPLE_JS,
  },
  "zh-Hans": {
    display: "字体，是文字的呼吸。",
    body:
      "优秀的正文字体在各种屏幕上都保持稳定的阅读节奏。简体汉字与拉丁字母、阿拉伯数字的混排应当自然。" +
      "设计师需要同时检查 14px、16px、20px 的显示效果，以及行高 1.5 与 1.7 的差异。" +
      "标点「」、。，·的重心与汉字保持一致，数字 0123456789 与字母 ABCabc 共同构成一条平衡的基线。",
    ui: "首页 · 搜索 · 消息 · 设置 · 个人资料 · 新建 · 排序 · 2025年4月20日 · ¥128.00",
    code: CODE_SAMPLE_JS,
  },
  "zh-Hant": {
    display: "字體，是文字的呼吸。",
    body:
      "優秀的內文字體在各種螢幕上都保持穩定的閱讀節奏。繁體漢字與拉丁字母、阿拉伯數字的混排應當自然。" +
      "設計師需要同時檢查 14px、16px、20px 的顯示效果，以及行高 1.5 與 1.7 的差異。" +
      "標點「」、。，·的重心與漢字保持一致，數字 0123456789 與字母 ABCabc 共同構成一條平衡的基線。",
    ui: "首頁 · 搜尋 · 通知 · 設定 · 個人檔案 · 新增 · 排序 · 2025年4月20日 · NT$380",
    code: CODE_SAMPLE_JS,
  },
  ko: {
    display: "타이포그래피는 읽는 사람의 리듬을 존중한다.",
    body:
      "좋은 본문 서체는 화면 크기와 해상도를 가리지 않고 안정적인 가독성을 제공합니다. " +
      "한글과 라틴 문자, 숫자의 혼용에서 베이스라인의 정렬을 확인하세요. " +
      "설계(設計)와 디자인은 같은 의미로 쓰입니다. 0123456789 와 ABCabc 가 14px, 16px, 20px 에서 어떻게 보이는지 비교해 보세요.",
    ui: "홈 · 검색 · 알림 · 설정 · 프로필 · 새로 만들기 · 정렬 · 2025년 4월 20일 · ₩4,800",
    code: CODE_SAMPLE_JS,
  },
  de: {
    display: "Typografie prägt Stimme und Atem eines Textes.",
    body:
      "Victor jagt zwölf Boxkämpfer quer über den großen Sylter Deich — ein Pangram für deutsche Umlaute. " +
      "Gute Lesbarkeit zeigt sich in äöü und ß genauso wie in Ziffern 0123456789 und lateinischen Buchstaben ABCabc. " +
      "Prüfe Schriftgrößen 14 px, 16 px und 20 px sowie Zeilenhöhen 1,5 und 1,7. Straße, Maß, Größe — die Eszett-Form zählt.",
    ui: "Startseite · Suche · Benachrichtigungen · Einstellungen · Profil · Neu · Sortieren · 20.04.2025 · 12,99 €",
    code: CODE_SAMPLE_JS,
  },
};

export function getPreset(language: Language, context: SampleContext): string {
  return PRESETS[language][context];
}
