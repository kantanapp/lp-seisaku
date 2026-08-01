/* =========================================================
   lead-config.js ― 案件別設定（量産時はこのファイルだけ差し替える）
   ---------------------------------------------------------
   ・LEAD_ENDPOINT … GAS ウェブアプリの /exec URL（デプロイ後に貼る）
   ・SHARED_TOKEN  … GAS 側 CONFIG.SHARED_TOKEN と“完全一致”させる合言葉
   ・CASE_ID       … この案件の識別子（スプレッドシートの案件ID列に入る）

   ★LEAD_ENDPOINT が空の間は、フォームは mailto に自動フォールバックする
     （GAS 未デプロイでも問い合わせが死なないための安全網。デプロイ後にURLを入れると
      自動で GAS 送信へ切替わる）。
   ========================================================= */
window.LEAD_CONFIG = {
  LEAD_ENDPOINT: "https://script.google.com/macros/s/AKfycbyKhS_31alSbAHC2DPemL-9eJXuuDHMl8TSH6jlnPHSueLlbzTxEwOySgOC08l9M4XU/exec",
  SHARED_TOKEN:  "hvvF24HC8uZpnJkWKmDN-AQeHUitZ_Fa", // GAS の CONFIG.SHARED_TOKEN と一致（設定済み）
  CASE_ID:       "lpseisaku",
  MAILTO_TO:     "gen@okigen.com", // フォールバック用（LEAD_ENDPOINT 未設定時）
  TEL:           "098-911-8462",   // エラー時に案内する電話番号
};
