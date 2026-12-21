
## サイト運営について
このサイトは作者のかごめさん公認のもと、作者本人ではなく “1人のファン” が作成・更新を担当しています。作者の世界観を広めるためのファン活動の一環として運営しています。

## 報告先
サイトに関する不具合、苦情などはこちら
- https://forms.gle/7VjhFz6nc6awQBBA9

## 自動テスト

Playwrightでトップ、プロフィールメーカー、ギャラリーをPC・スマートフォン相当の表示で検証できます。実行は利用者が行います。

```bash
npm install
npx playwright install chromium
npm run test:e2e -- home-profile.spec.mjs profile-maker.spec.mjs gallery-filter.spec.mjs --project=desktop-1440 --project=iphone-se
```

詳しい対象規格、確認項目、失敗時の調査方法は[ギャラリー誤判定報告UI Playwright検証](docs/GALLERY_REPORT_TESTING.md)を参照してください。

同じ範囲をキャプチャなしで確認するには `npm run test:e2e:no-capture -- home-profile.spec.mjs profile-maker.spec.mjs gallery-filter.spec.mjs --project=desktop-1440 --project=iphone-se` を実行します。キャプチャありのスクリーンショットと失敗時の診断データは `test-results/`、両モードのHTMLレポートは `playwright-report/index.html` に出力されます。コマンドを続けて実行すると前回の出力を更新します。

トップの更新履歴は `_data/updates.yml` に掲載日、内容、リンク先を追加すると新しい順に表示されます。

## プロフィールメーカーの入力復元

[過去のカード画像から編集用URLを作るプロンプト](docs/PROFILE_MAKER_IMPORT.md)に、GETパラメータと画像を添付するときの手順をまとめています。
