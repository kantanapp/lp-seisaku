/* =========================================================
   lead-config.js ― 案件別設定（量産時はこのファイルだけ差し替える）
   ---------------------------------------------------------
   ★★このファイルは GitHub Pages で全世界に公開される。秘密は絶対に書かないこと。★★
     公開されても無害な値だけを置く（endpoint / CASE_ID / CAPTCHA サイトキー=公開鍵）。
     通知先メール・シークレット・READ_TOKEN はここに書かない（GAS 側 Script Properties へ）。

   ・LEAD_ENDPOINT   … GAS ウェブアプリ（フォーム用デプロイ）の /exec URL
   ・SHARED_TOKEN    … 書込用の合言葉。公開される前提の“ただの入口フィルタ”。
                       本当の防御は GAS 側の CAPTCHA/ハニーポット/レート制限が担う。
   ・CASE_ID         … この案件の識別子（スプレッドシートの案件ID列に入る）
   ・CAPTCHA_SITEKEY … Cloudflare Turnstile のサイトキー（公開鍵）。空の間は CAPTCHA 無効。
                       ここにキーを入れ、かつ GAS 側 Script Properties に CAPTCHA_SECRET を
                       登録すると、CAPTCHA が自動で有効化される。
   ・TEL             … 送信エラー時に画面へ案内する電話番号
   ========================================================= */
window.LEAD_CONFIG = {
  LEAD_ENDPOINT:   "https://script.google.com/macros/s/AKfycbxhHjkO9ymkVDgEJK-cwTDJCj8KmcypLq80gQcXmLSJ002ILS3kzuLHQcwdp_C7VseZ/exec",
  SHARED_TOKEN:    "hvvF24HC8uZpnJkWKmDN-AQeHUitZ_Fa", // GAS の CONFIG.SHARED_TOKEN と一致
  CASE_ID:         "lpseisaku",
  CAPTCHA_SITEKEY: "0x4AAAAAAEF6AUXuRUngrNPU", // Cloudflare Turnstile サイトキー（公開鍵）。GAS側 CAPTCHA_SECRET と揃うと点火
  TEL:             "098-911-8462",   // エラー時に案内する電話番号
};
