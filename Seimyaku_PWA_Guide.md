# 初代『星脈の継ぎ手』PWA 配置・検証ガイド

[既存の公開先](https://masaopuyo2.github.io/Seimyaku/)向けのPWA対応版です。下記の手順でファイルを配置すると、Android Chromeからインストールできる構成になります。GitHub Pagesへの反映は未実施です。ゲーム本体は [公開リポジトリの `main/index.html`](https://github.com/masaopuyo2/Seimyaku/blob/main/index.html) を使用しています。PWA用に追加した8行を取り除くと、元のHTMLと1バイトずつ一致します。

## GitHub Pagesへの配置

1. 冒険中のセーブがある場合は、公開中のゲームで拠点から「設定」→「セーブデータを出力」を選び、JSONを保管します。
2. ZIPを展開します。`masaopuyo2/Seimyaku` の `main` ブランチで、既存の `index.html` と同じディレクトリに表のファイルを置きます。既存の `index.html` はZIP内の版で差し替え、他のファイルは残します。ZIP名のフォルダを公開パスの下に増やさず、`icons/` の階層を維持してください。
3. `index.html`、`sw.js`、`manifest.webmanifest`、両方のPNGと `.gitattributes` を同じコミットで反映します。`tools/refresh-pwa.py` も同じ階層で管理すると、次回の更新に使えます。ローカルでファイルを差し替えずにZIPの内容をそのまま配置する場合は、ハッシュを生成し直す必要はありません。
4. GitHubの「Settings」→「Pages」で公開元とデプロイの完了を確認します。完了後は、アクセス先を変えずに `https://masaopuyo2.github.io/Seimyaku/` を開きます。ブラウザが古いHTMLを表示している場合は、オンラインの状態でページを開き直します。[GitHub Pagesの公開元設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

| ファイル | 変更 | 内容 |
| --- | --- | --- |
| `index.html` | 差し替え | manifestとアイコンの参照、Service Workerの登録を追加。テーマカラー `#101c20` とスマホ用viewportは既存設定を使用 |
| `manifest.webmanifest` | 追加 | アプリ名「星脈の継ぎ手」、`standalone`、起動先とスコープを指定 |
| `sw.js` | 追加 | ゲームとPWA素材の事前保存、更新版の整合性確認、旧キャッシュの整理 |
| `icons/icon-192.png`、`icons/icon-512.png` | 追加 | 灯台街ルノと星脈をモチーフにした専用アイコン |
| `.gitattributes` | 追加 | ハッシュ確認対象の改行やバイト列がGitで変換されるのを防止 |
| `tools/refresh-pwa.py` | 追加 | 更新時にキャッシュの版とファイルのハッシュを生成・確認 |
| `Seimyaku_PWA_Guide.md` | 追加 | このガイド |

`start_url`、manifestの `scope`、Service Worker登録の `scope` はすべて `./` です。既存の公開先では `/Seimyaku/` になります。URL末尾の斜線を含めて公開先を案内してください。直リンクの `/Seimyaku/index.html` からも同じゲームを開けます。アプリ識別子には既定の起動URLを使います。

## Android Chromeでのインストール

1. 既存の進行データを使う場合は、先にプレイ元のブラウザで拠点からJSONを出力します。
2. Android Chromeで [既存の公開ページ](https://masaopuyo2.github.io/Seimyaku/) をオンラインで開き、タイトル画面を最後まで読み込みます。初回のキャッシュを取得できるよう、接続したままインストールと初回起動まで進めます。
3. Chrome右上の「︙」から「ホーム画面に追加」→「インストール」を選びます。Chromeの版によって、メニューに「アプリをインストール」と直接表示される場合もあります。
4. ホーム画面の専用アイコンから起動します。インストール版は `standalone` で開きます。URLバー、タブ、Chromeの通常メニューが表示されないことを確認してください。
5. 進行が見当たらない場合は、新しく始める前に、タイトル画面の「セーブデータを取り込む」からJSONを選びます。進行中のデータに上書きする場合は、「設定」から取り込んで、既存の二段階確認を進めます。
6. 音を有効にして少し進めます。アプリを閉じ、機内モードに切り替えてホーム画面から起動し、進行が残っていることを確認します。

Chromeのメニューや表示名は端末によって異なります。「ショートカットを作成」だけが表示される場合は、Chromeの通常画面で開くことがあります。公開先のHTTPS URLを開いていることと、デプロイが完了していることを確認してください。[MDNのインストール案内](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing)

## セーブとオフライン

- ゲームの既存キー `seimyaku-v1-critical`、`seimyaku-v1`、`seimyaku-v1-copy` とJSON形式を維持しています。更新処理で整理するのはゲーム配信用のキャッシュです。
- ブラウザ版で続きが出ても、インストール版でも同じ進行が見えるかを起動後に確認してください。別ブラウザ、別プロファイル、別ドメイン、ローカルHTMLからの移行には、ゲームの出力・取込機能を使えます。同じ保存領域を共有していると決めつけず、先にJSONを保管してください。[MDNのLocalStorage仕様](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- Chromeのサイトデータ削除や、アンインストール時のサイトデータ削除などで、保存された進行やオフライン用キャッシュが消える場合があります。JSONは端末のダウンロードフォルダなど、Chromeのサイトデータとは別の場所に残してください。
- オフライン用に `index.html`、manifest、アイコン2点を事前保存します。モンスターや背景はHTML内のデータから描画し、装備画像も埋め込みです。BGM・効果音はWeb Audioで生成されます。ゲーム起動・プレイに外部のフォント、画像、音源、JavaScript、APIを必要とする箇所は見つかりませんでした。音声の開始は従来どおり操作後です。

## 次回のゲーム更新

1. ZIPに含まれるPWA用のタグと登録スクリプトを残して `index.html` を更新します。元のゲームHTMLから差し替える場合は、PWA用の2つのリンクと末尾のスクリプトを引き継ぎます。
2. 公開するファイルをすべて用意した状態で、同じディレクトリから実行します。

   ```bash
   python3 tools/refresh-pwa.py
   python3 tools/refresh-pwa.py --check
   ```

3. 更新したゲーム・素材と、新しい `sw.js` をまとめて公開します。確認処理は、配信されたファイルがその版のSHA-256と揃っている場合にのみ、新しいキャッシュを有効化できるようにします。
4. 利用者がオンラインで起動するとChromeが更新を確認します。ダウンロード完了後、古い版を開いているアプリ画面と同じゲームのChromeタブをすべて閉じてから起動し直すと、新しい版が使われます。プレイ中の強制リロードはありません。[Service Workerの更新手順](https://web.dev/learn/pwa/service-workers)

## 検証結果

配布版のキャッシュ識別子は `03d2a135764cedcf38b0` です。Chromium系のデスクトップChromeで、既存の公開先と同じ `/Seimyaku/` 配下に置いて確認しました。ゲーム進行とセーブの一部は、元のJavaScriptをNode.js/V8で実行し、ブラウザの保存領域や画面を模擬して追加確認しました。

| 項目 | 結果 | 確認内容 |
| --- | --- | --- |
| 1. Android Chromeからインストールできる構成 | 構成を確認 | manifestの名前、起動先、スコープ、`standalone` とPNGの寸法を確認。Chromeでmanifestが取得でき、Service Workerが有効になることを確認 |
| 2. ホーム画面からURLバーなしで起動 | Android実機は未検証 | アプリとして起動したときに `standalone` を要求する設定を確認 |
| 3. 通常ブラウザ版 | 確認 | Chromeで既存セーブからゲームと拠点が表示された。PWA追加分を除いたHTMLが既存版とバイト単位で一致 |
| 4. 進行とセーブ・ロード | 確認 | デスクトップChromeで保存済みの進行を読み込み。V8検証で序盤の進行、ダンジョン再開、JSONの出力・取込、上書き時の二段階確認を実行 |
| 5. オフライン起動 | 確認 | デスクトップChromeで配信側からゲームファイルを外し、`/Seimyaku/` と `/Seimyaku/index.html` をそれぞれキャッシュから起動。V8検証ではキャッシュのゲームからダンジョンに入場 |
| 6. 終了・再起動後のセーブ | ブラウザで確認 | ゲームタブを閉じ、配信側にゲームファイルがない状態で開き直し、所持金と仲間が維持された。Androidアプリ終了後の再起動は未検証 |
| 7. 更新後のセーブ | 確認 | デスクトップChromeで不完全な更新が拒否された。次いで正常な更新が待機し、旧画面を閉じて開き直すと適用された。既存の進行を保持し、旧キャッシュが整理された |
| 8. BGM・効果音 | 発音処理を確認 | 計測用コピーをデスクトップChromeで操作し、Web Audioの稼働とBGM・効果音の発音予約を確認。Android実機からの音の聞き取りは未検証 |
| 9. スマートフォン幅のレイアウト | デスクトップChromeで比較 | 320・360・393・430 CSS pxの拠点画面で旧版とPWA版の表示幅が一致。393・430pxでは両版とも横方向に438pxまでのはみ出しがあり、ゲームのCSSは元のまま。Android実機は未検証 |

Android Chromeでのインストール実行、ホーム画面アイコンとURLバーなしの起動、機内モードでの再起動、アプリ終了・更新後の保存、実機での音と表示は上のインストール手順で確認できます。
