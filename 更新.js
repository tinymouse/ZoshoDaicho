// 取得した情報をシートの最終行にセット
//
function addInfo(info) {
  info.uuid = Utilities.getUuid();  // 商品情報に UUID をセット

  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳");
  var columns = header.getValues()[0];
  var range = header.getDataRegion();
  var index = (range.getLastRow() - header.getRowIndex() - 1) + 1;   // データの最終行
  for (key in info) {
    var pos = columns.indexOf(key);
    if (pos < 0) continue;
    var value = info[key];
    if (key == 'tags') {
      var tags = [];
      value.forEach(function(value){
        tags.push(value.name);
      });
      value = tags.join(",");
    }
    header.offset(index + 1, pos, 1, 1).setValue(value);    // 指定した情報をシートにセット
  }
  return info;
}

// 指定された情報でシートの情報を更新
//
function updateInfo(info) {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳");
  var columns = header.getValues()[0];
  var range = header.getDataRegion();
  if (range.getNumRows() <= 1) return null;
  var values = range.offset(1, columns.indexOf('uuid'), range.getNumRows() - 1, 1).getValues();
  var index = values.findIndex(function(element){
    return element.some(function(element){
      return (element == info.uuid);
    });
  });
  if (index < 0) return false;
  for (key in info) {
    var pos = columns.indexOf(key);
    if (pos < 0) continue;
    var value = info[key];
    if (key == 'tags') {
      var tags = [];
      value.forEach(function(value){
        tags.push(value.name);
      });
      value = tags.join(",");
    }
    header.offset(index + 1, pos, 1, 1).setValue(value);    // 指定した情報をシートにセット
  }
  return true;
}

// タグ一覧が編集されたら
//
function onEditTags(e) {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName('タグ一覧');
  var columns = header.getValues()[0];
  var cell = e.range.getCell(1, 1);    // 編集されたセル
  if (header.getSheet().getSheetId() != cell.getSheet().getSheetId()) {
    return;
  }
  if (cell.getColumn() != header.getColumn() + columns.indexOf("name")) {    // タグ名称が変更されたのでなかったら
    return;
  }
  // 入力されたタグ名称を取得
  var name = e.value.toString();
  var old = e.oldValue.toString();
  // 蔵書台帳のタグを変更
  replaceTags(old, name);
}

function replaceTags(oldValue, newValue) {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳");
  var columns = header.getValues()[0];
  var contents = header.getDataRegion().offset(1, 0, header.getDataRegion().getNumRows() - 1);
  // 蔵書台帳のタグを変更
  var values = contents.getValues();
  for (var i = 0; i < values.length; i++) {
    for (var j = 0; j < values[i].length; j++) {
      if (values[i][j] == oldValue) {
        values[i][j] = newValue;
      }
    }
  }
  contents.setValues(values);
}

// 指定された情報でシートの情報を更新
//
function setTags(infos) {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("タグ一覧");
  var columns = header.getValues()[0];
  // シートから全ての登録情報を取得
  if (header.getDataRegion().getNumRows() - 1 > 1) {
    var contents = header.getDataRegion().offset(1, 0, header.getDataRegion().getNumRows() - 1);
    contents.clearContent();
  }
  // 指定された情報をシートにセット
  infos.forEach(function(info, index){
    for (prop in info) {
      var pos = columns.indexOf(prop);
      if (pos < 0) continue;
      header.offset(index + 1, pos, 1, 1).setValue(info[prop]);    // 指定した情報をシートにセット
    }
    // タグ一覧の名前を変更
    if (info.name != info.old) {
      replaceTags(info.old, info.name);
    }
  });
}
