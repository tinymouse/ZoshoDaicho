// GET リクエストに応答する
//
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('app')
  .addMetaTag('viewport', 'width=device-width, initial-scale=0.4, user-scalable=no')
  .setTitle("蔵書台帳");
}

// スクリプト ID
//
function MyScriptID(){
  return ScriptApp.getScriptId()
}

function MyFileId() {
  return SpreadsheetApp.getActiveSpreadsheet().getId();
}

// テストと承認
//
function doTest() {
  Logger.log("テスト実行しました");
}
