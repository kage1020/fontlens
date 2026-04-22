# FontLens

**書体を、同じ条件で、並べて見る。**

Web フォントの採用判断は「実際に並べて、同じ文章で、同じサイズで」見るのが一番確実です。FontLens は Google Fonts、任意の CDN URL、システムインストール済みフォントを一画面に呼び出して、本文・見出し・UI・コードまで同時に検証できる比較ツールです。

**→ [fontlens.kage1020.com](https://fontlens.kage1020.com)**

---

## なぜ FontLens か

フォント選びの現場では、こんなことが起きます。

- Google Fonts の試用ページは 1 書体ずつしか見られない
- Figma やエディタに流し込んで比べると、サイズも行間もバラバラ
- 「日本語＋英数字が混在する段落」「コード用の等幅」「タイトルの見出し」を一度に検証したい
- その書体、本当にドイツ語の ß や韓国語の 한글 をカバーしている？
- サブセット化された社内 CDN のフォントで、どの文字が欠けているのか可視化したい

FontLens はそのすべてを、1 ページ・1 設定・同一テキストで並列比較します。

## 特徴

### 3 種類のフォントソースを混ぜて比較

- **Google Fonts** — API キー不要の代替リスト (17 書体) / 設定すれば全 1500+ 書体から検索
- **URL 指定** — 任意の CDN・自社ホスティングの `.woff2` / `.woff` / `.ttf` / `.otf`
- **システムフォント** — Chromium 系ブラウザの Local Font Access API で OS インストール済み書体に直接アクセス

それぞれ個別にソースを気にせず、同じサイドバーから並べて追加できます。

### 4 つのコンテキストを同時検証

1 つの書体カードの中に、Display（見出し）／Body（本文）／UI テキスト／Code を自動レスポンシブ配置。画面を広げれば横 4 分割、狭めれば折り返し、用途ごとの印象の違いを一目で確認できます。

### 多言語サンプル

- 日英混在 / 日本語 / English / 简体中文 / 繁體中文 / 한국어 / Deutsch
- 常用漢字、ひらがな・カタカナ・約物、ßäöü、ハングル、簡繁体の区別まで含むリアルなサンプル
- カスタムテキスト入力にも対応

### 「フォールバックを無効化」モード

通常、ブラウザは書体にないグリフを OS のデフォルトで代替表示するため、そのフォントのカバー範囲がわかりません。FontLens はこのモードで**読み込んだ書体にないグリフを豆腐 (□) に置換**して描画します。サブセット化されたフォントの欠落箇所、Latin のみのフォントに日本語を流し込んだときのカバレッジなどが一目瞭然。

### タイポグラフィ調整

- サイズ (10–96px) / ウェイト (100–900) / 行間 / 字間 / イタリック
- OpenType 11 機能: `liga`, `calt`, `dlig`, `ss01`〜`ss05`, `tnum`, `onum`, `zero`
- すべての調整が全フォントに即時反映

### リンクでシェア

追加したフォント群・言語・設定・カスタムテキストを URL に圧縮格納。チームに「この組み合わせで見比べて」を 1 リンクで共有できます。

### ダーク / ライトテーマ

OS 設定を初期値にしつつ、明示切替も。

## 使い方

1. サイドバーからフォントを追加
   - Google Fonts タブで書体名を検索して選択
   - URL タブに配信元 URL と family 名を入力
   - System タブでブラウザにシステムフォントへのアクセスを許可
2. 言語とコンテキストを選択
3. スライダーや OpenType トグルで条件を調整
4. 「URL をコピー」で状態を共有

## 対応ブラウザ

- **基本機能** (Google Fonts / URL / 設定 / シェア): 最新の Chrome / Edge / Firefox / Safari
- **システムフォント**: Chromium 系のみ（Local Font Access API 要件）。Firefox / Safari では該当セクションが無効化され、他の機能はそのまま使えます

## セルフホスト

Cloudflare Workers の Static Assets で 1 コマンド配信できます。

```bash
pnpm install
pnpm wrangler login
pnpm deploy
```

全 1500+ 書体のカタログを有効化するには [Google Fonts Developer API](https://developers.google.com/fonts/docs/developer_api) でキーを取得し、ビルド時に注入:

```bash
VITE_GOOGLE_FONTS_API_KEY=<your-key> pnpm deploy
```


## ライセンス

MIT

## 謝辞

- [Google Fonts](https://fonts.google.com/) のオープンなフォントエコシステムに
- 多言語の美しいグリフを提供する [Noto プロジェクト](https://notofonts.github.io/)、[Adobe Source Han](https://github.com/adobe-fonts/source-han-sans)、コミュニティのフォントデザイナーに
