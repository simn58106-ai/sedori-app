# せどりチェック - デプロイ手順

## 🚀 Vercelへのデプロイ（無料・5分で完了）

### ステップ1: GitHubにアカウント作成
1. https://github.com を開く
2. 「Sign up」でアカウント作成（無料）

### ステップ2: このフォルダをGitHubにアップロード
1. GitHubにログイン
2. 右上「+」→「New repository」をクリック
3. Repository name: `sedori-app`
4. 「Create repository」をクリック
5. 「uploading an existing file」をクリック
6. このフォルダの中身を全部ドラッグ＆ドロップ
7. 「Commit changes」をクリック

### ステップ3: Vercelにデプロイ
1. https://vercel.com を開く
2. 「Sign up」→「Continue with GitHub」でアカウント作成
3. 「Add New Project」をクリック
4. 「sedori-app」を選択して「Import」
5. Framework Preset: **Create React App** を選択
6. 「Deploy」をクリック
7. 2〜3分待つと完了！

### ステップ4: スマホにインストール
1. Vercelから発行されたURL（例: https://sedori-app-xxxx.vercel.app）をコピー
2. **スマホのChromeでURLを開く**
3. 右上「⋮」→「ホーム画面に追加」
4. アイコンが作成されてアプリのように使える！

---

## 📱 カメラが使えない場合

ChromeでURLを開いた際に「カメラを許可しますか？」が出たら「許可」を選択。
もし出ない場合:
1. Chromeのアドレスバー左の🔒をタップ
2. 「カメラ」→「許可」に変更
3. ページを再読み込み

---

## ⚠️ 現在の制限事項

このアプリは現在**デモ用ダミーデータ**で動作しています。
実際の価格を取得するには以下のAPIが必要です:

| 用途 | API |
|---|---|
| Amazon価格取得 | Keepa API（月約2,200円〜）|
| メルカリ売れた価格 | ラクマ・メルカリ非公式スクレイピング |
| JAN→商品名 | 楽天商品検索API（無料）|
