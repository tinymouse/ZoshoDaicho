// 商品情報を取得して返す
//
function doGetInfo(code, title) {
  if (!code && !title) {
    return {
        result: "code not correct", 
      };
  }
  // 指定された条件で情報を取得
  var infos = getInfos(code, title);
  if (!infos) {
    return {
        result: "info not found", 
        code: code,
      };
  }
  // JSON データで返信
  return {
      result: "info found", 
      code: code, 
      infos: infos
    };
}

// 指定された商品情報を追加
//
function doAddInfo(info, options) {
  var code = info.code ? info.code : info.title;
  // 入力された ISBN/JAN コードが登録済か確認
  if (!code) {
    return {
        result: "code not correct", 
      };
  }
  var infos = findInfos(code, { strict: true });
  if (infos && 
    !(options && options.force)) {    // 同じ商品も登録する指定を確認
    return {
        result: "info already exists",
        code: code,
        infos: infos
      };
  }
  // 商品情報をシートに追加
  info = addInfo(info);
  // JSON データを返す
  return {
      result: "info added", 
      code: code,
      infos: [
        info
      ]
    };
}

// 指定された商品情報を更新
//
function doUpdateInfo(info) {
  var code = info.code ? info.code : info.title;
  // 指定された情報でシートの情報を更新
  updateInfo(info);
  // JSON データを返信
  return {
      result: "info updated",
      code: code,
      infos: [
        info
      ]
    };
}

// 情報を取得して返す
//
function doFind(keywords) {
  // 指定したキーワードでシートから情報を検索
  var infos = findInfos(keywords);
  // JSON データを返信
  if (!infos) {
    return {
        result: "info not found", 
        keywords: keywords
      };
  }
  // 取得した情報を JSON データで返信
  return {
      result: "info found",
      keywords: keywords, 
      infos: infos
    };
}

// ↓必要か

// タグ一覧をシートにセット
//
function doSetTags(tags) {
  // 指定された情報でシートの情報を更新
  setTags(tags);
  // JSON データを返信
  return {
      result: "info updated",
    };
}

// タグ一覧を取得して返す
//
function doGetTags() {
  // タグ一覧をシートから取得
  var infos = getTags();
  if (!infos) {
    return {
        result: "no info", 
      };
  }
  // JSON データで返信
  return {
      result: "info found", 
      infos: infos
    };
}

