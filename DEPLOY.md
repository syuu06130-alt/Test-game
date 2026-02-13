# 🚀 GitHub Pages デプロイ手順

## ✅ 修正完了

GitHub Pagesは**静的サイト専用**なので、Node.jsサーバーが動作しません。  
そのため、**2つのバージョン**を用意しました：

### 📦 ファイル構成

```
fps-arena-game/
├── 【サーバー版 - マルチプレイヤー対応】
│   ├── server.js          # Node.js + Socket.io サーバー
│   ├── game.js            # マルチプレイヤー対応クライアント
│   ├── index.html         # マルチプレイヤー用HTML
│   └── package.json       # 依存関係
│
└── 【静的版 - GitHub Pages用】
    ├── game-static.js     # シングルプレイヤー専用
    ├── index-static.html  # 静的HTML
    └── styles.css         # 共通CSS
```

---

## 🌐 方法1: GitHub Pages（無料・簡単）

### ステップ1: 静的版ファイルの準備

GitHubリポジトリに以下をアップロード：

```
your-repo/
├── index.html        ← index-static.html をリネーム
├── game.js           ← game-static.js をリネーム
└── styles.css        ← そのまま
```

**重要**: `index-static.html` を `index.html` にリネーム！

### ステップ2: GitHub Pagesを有効化

1. GitHubリポジトリの **Settings** タブを開く
2. 左メニューから **Pages** を選択
3. **Source** で `main` ブランチを選択
4. **Save** をクリック

### ステップ3: デプロイ完了

数分後、以下のURLでアクセス可能：
```
https://yourusername.github.io/your-repo-name/
```

### 📝 制限事項

- ✅ AIボット対戦のみ（シングルプレイヤー）
- ❌ マルチプレイヤーは**不可**（サーバーが必要）
- ✅ 完全無料
- ✅ 高速配信（CDN経由）

---

## 🚀 方法2: Render（マルチプレイヤー対応）

マルチプレイヤー版をデプロイする場合は**Render**を推奨：

### ステップ1: Renderアカウント作成

https://render.com でアカウント作成（無料）

### ステップ2: 新規Web Service作成

1. **New +** → **Web Service** を選択
2. GitHubリポジトリを接続
3. 以下の設定：

```
Name: fps-arena
Environment: Node
Build Command: npm install
Start Command: npm start
Plan: Free
```

### ステップ3: 環境変数（不要）

環境変数は設定不要です。

### ステップ4: デプロイ

**Create Web Service** をクリック。  
5-10分でデプロイ完了。

### ステップ5: game.jsの修正

デプロイ後、`game.js`の以下を修正：

```javascript
// 修正前
socket = io(window.location.origin, {

// 修正後（RenderのURL）
socket = io('https://fps-arena.onrender.com', {
```

再度GitHubにプッシュすれば、自動で再デプロイされます。

### 📝 Render特徴

- ✅ マルチプレイヤー対応
- ✅ Socket.io対応
- ⚠️ 無料プランは初回アクセス時に起動に30秒かかる
- ✅ 自動スケーリング

---

## 🎯 方法3: その他のホスティング

### Heroku（有料化）
- 以前は無料プランがあったが、現在は有料のみ
- デプロイ手順は同じ

### Glitch
1. https://glitch.com でプロジェクト作成
2. `package.json`, `server.js`, `game.js`, `index.html`, `styles.css` をアップロード
3. 自動でデプロイ

### Railway
1. https://railway.app でプロジェクト作成
2. GitHubリポジトリ接続
3. 自動デプロイ

---

## 🔧 トラブルシューティング

### 画面が真っ白

**原因**: ファイル名が間違っている

**解決策**:
1. `index-static.html` → `index.html` にリネーム
2. `game-static.js` → `game.js` にリネーム
3. GitHubに再プッシュ

### コンソールエラー: "Failed to load module"

**原因**: ファイルパスが間違っている

**解決策**:
`index.html`の script タグを確認：
```html
<script type="module" src="game.js"></script>
```

### 接続エラー（マルチプレイヤー版）

**原因**: サーバーURLが間違っている

**解決策**:
`game.js`の socket.io接続先を確認：
```javascript
socket = io('https://your-app.onrender.com', {
```

---

## 📊 推奨デプロイ方法

| 目的 | 推奨方法 | 理由 |
|------|----------|------|
| デモ・ポートフォリオ | GitHub Pages | 無料・簡単・高速 |
| 本格的な対戦ゲーム | Render | マルチプレイヤー対応 |
| 開発中のテスト | ローカル | `npm start` で即起動 |

---

## 🎮 GitHub Pages版の確認方法

デプロイ後、ブラウザで以下を確認：

1. ✅ メニュー画面が表示される
2. ✅ AIボット選択ボタンが3つある
3. ✅ ゲーム開始でマップが読み込まれる
4. ✅ 敵AIが動き回る
5. ✅ 射撃・移動が正常に動作

---

## 💡 よくある質問

**Q: マルチプレイヤーをGitHub Pagesで動かせますか？**  
A: いいえ。GitHub Pagesは静的ファイルのみ対応です。

**Q: 無料でマルチプレイヤー対応できますか？**  
A: はい。Renderの無料プランで可能です。

**Q: 独自ドメインを使えますか？**  
A: はい。GitHub Pages、Renderともに対応しています。

**Q: HTTPSに対応していますか？**  
A: はい。GitHub Pages、Renderともに自動でHTTPS対応です。

---

## 📞 サポート

問題が発生した場合は、GitHubのIssuesで報告してください。

**Happy Gaming! 🎮**
