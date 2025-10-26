function fnc1(){
  var keywords = "JavaScript|Node";
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳");
  var columns = header.getValues()[0];
  var range = header.getDataRegion();
  var values = range.offset(1, 0, range.getNumRows() - 1).getValues();  // スプレッドシートから情報を取得
  var founds = values.filter(function(value){
    return (value.some(function(value){ 
      return value.toString().includes(keywords);
    }));
  });
  var result = [];
  founds.forEach(function(value){
    var buf = {};
    for (var n = 0; n < columns.length && n < value.length; n++) {
      buf[columns[n]] = value[n];
    }
    result.push(buf);
  });
  return result;
}

function fnc2(){
  var keywords = "JavaScript|Node";
  var bufs = [];
  keywords.split("|").forEach(function(words){
    var buf = "^";
    words.split(" ").forEach(function(word){
      buf += "(?=.*" + word + ")"
    });
    bufs.push(buf);
  });
  var exp = bufs.join("|");

  var range = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳").getDataRegion();
  var founds = range
    .createTextFinder(exp)
    .useRegularExpression(true)
    .findAll();
  founds.forEach(function(cell){
    Logger.log(cell.getValue());
  });
}

// 指定したキーワードでシートから登録情報を検索
//
function findInfos(keywords, options) {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳");
  var columns = header.getValues()[0];
  var range = header.getDataRegion();
  if (range.getNumRows() <= 1) return null;
  var values = range.offset(1, 0, range.getNumRows() - 1).getValues();
  // 全ての登録情報から指定したキーワードで抽出
  if (!options) options = {};
  var found = values.filter(function(element, index, array) {
    var value = element.join("\t");
    return keywords.split(",").every(function(keyword, index, array) {    // 「,」で区切られた文字列をアンド条件で
      return keyword.split("|").some(function(keyword, index, array) {    // 「|」で区切られた文字列をオア条件で
        if (options.strict) {
          return element.some(function(value, index, array) {
            return value.toString() == keyword;
          });
        }
        else {
          return (value.toLowerCase().indexOf(keyword.toLowerCase()) > -1);
        }
      });
    });
  });
  // 抽出した情報を返す
  if (!options.num) options.num = 100;
  var result = [];
  var tags = getTags();
  for (var i = 0; i < found.length && i < options.num; i++) {
    value = found[i];
    var info = {};
    for (var n = 0; n < columns.length && n < value.length; n++) {
      info[columns[n]] = value[n];
    }
    var buf = info.tags.split(",");
    info.tags = tags.filter(function(obj){
      return buf.indexOf(obj.name) >= 0;
    });
    result.push(info);
  }
  if (result.length == 0) {
    return null;
  }
  return result;
}

// 指定した ISBN/JAN コードでシートから登録情報を検索
//
function existsInfo(code) {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("蔵書台帳");
  var columns = header.getValues()[0];
  var range = header.getDataRegion();
  if (range.getNumRows() <= 1) return null;
  var values = range.offset(1, 0, range.getNumRows() - 1).getValues();
  // 登録情報から指定した ISBN/JAN コードで抽出
  var founds = values.filter(function(element, index, array) {
    return element.some(function(element, index, array) {
      return (element.toString().indexOf(code) > -1);
    });
  });
  // 情報が見つかったか返す
  return (founds.length > 0);
}

// タグ一覧を取得
//
function getTags() {
  var header = SpreadsheetApp.getActiveSpreadsheet().getRangeByName('タグ一覧');
  var columns = header.getValues()[0];
  var range = header.getDataRegion();
  if (range.getNumRows() <= 1) return null;
  var values = range.offset(1, 0, range.getNumRows() - 1).getValues();    // スプレッドシートから情報を取得
  var result = [];
  values.forEach(function(value){
    var buf = {};
    for (var n = 0; n < columns.length && n < value.length; n++) {
      buf[columns[n]] = value[n];
    }
    result.push(buf);
  });
  if (result.length == 0) {
    return null;
  }
  return result;
}
