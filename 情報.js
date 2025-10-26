// 外部のデータベースから情報を取得
//
function getInfos(code, keywords) {

  if (code == "9999999999999") {
    return [
      {
        code: "9999999999999",
        title: "書名 1",
        author: "著者",
        publisher: "出版社",
        date: "2022/09/15",
        price: 9999
      },
      {
        code: "9999999999999",
        title: "書名 2",
        author: "著者",
        publisher: "出版社",
        date: "2022/09/15",
        price: 9999
      },
    ]
  }
  else if (code == "0000000000000") {
    return [];
  }
  //↑ダミーの情報を返す

  var infos = getInfosFromNdl(code, keywords);
  if (Object.isEmpty(infos)) {
    infos = getInfosFromOpenDB(code);
  }
  if (Object.isEmpty(infos)) {
    getInfosFromGoogle(code, keywords);
  }
  if (Object.isEmpty(infos)) {
    infos = getInfosFromRakuten(code, keywords);
  }  
  return infos;
}

/*
Google Apps Scriptで書籍検索を実装してみる【GAS】 🌴 officeの杜 🥥 
https://officeforest.org/wp/2019/01/22/google-apps-scriptで書籍検索を実装してみる/
*/

// 国立国会図書館のデータベースから情報を取得
//
function getInfosFromNdl(isbn, keyword) {
  var url = "https://iss.ndl.go.jp/api/opensearch?cnt=50";
  if (isbn) {
    url += "&isbn=" + isbn;
  }
  if (keyword) {
    url += "&any=" + encodeURIComponent(keyword);
  }
  try {
    var response = UrlFetchApp.fetch(url);
    if (!response) {
      return null;
    }
    var xml = XmlService.parse(response.getContentText());
    if (!xml) {
      return null;
    }
    var items = xml.getRootElement().getChild("channel").getChildren("item");
    if (items.length == 0) {
      return [];
    }
    var namespaceDc = XmlService.getNamespace("dc", "http://purl.org/dc/elements/1.1/");
    var namespaceDcndl = XmlService.getNamespace("dcndl", "http://ndl.go.jp/dcndl/terms/");
    var namespaceXsi = XmlService.getNamespace("xsi", "http://www.w3.org/2001/XMLSchema-instance");
    var infos = [];
    items.forEach(function(item){
      var info = {};
      info.code = isbn;
      if (!info.code) {
        item.getChildren("identifier", namespaceDc).forEach(function(prop){
          if (prop.getAttribute("type", namespaceXsi).getValue() == "dcndl:ISBN") info.code = prop.getText();
        }); 
      }
      if (!info.code) {
        item.getChildren("identifier", namespaceDc).forEach(function(prop){
          if (prop.getAttribute("type", namespaceXsi).getValue() == "dcndl:JPNO") info.code = prop.getText();
        }); 
      }
      var title = item.getChildText("title", namespaceDc);
      var volume = item.getChildText("volume", namespaceDcndl);
      if (volume) title += " (" + volume + ")";
      info.title = title;
      var creators = item.getChildren("creator", namespaceDc);
      var authors = [];
      creators.forEach(function(value){
        authors.push(value.getText());
      });
      info.author = authors.join(";");
      info.publisher = item.getChildText("publisher", namespaceDc);
      var date = item.getChildText("pubDate");
      if (date) {
        info.date = dayjs.dayjs(date).format("YYYY/MM/DD")
      }
      var price = item.getChildText("price", namespaceDcndl);
      if (price) {
        info.price = price.replace("\\","").replace("円","").replace(/,/g,"");
      }
      infos.push(info);
    });
    return infos;
  }
  catch(e) {
    return null;
  }
}

// 楽天ブックスのデータベースから情報を取得
//
function getInfosFromRakuten(jan, keyword) {
  var RakutenBooksAppId = SpreadsheetApp.getActiveSpreadsheet().getRangeByName("RakutenBooksAppId").getValue();
  if (!RakutenBooksAppId) {
    return [];
  }
  var url = "https://app.rakuten.co.jp/services/api/BooksTotal/Search/20170404?format=xml&applicationId=" + RakutenBooksAppId;
  if (jan) {
    url += "&isbnjan=" + jan;
  }
  if (keyword) {
    url += "&keyword=" + encodeURIComponent(keyword);
  }
  try {
    var response = UrlFetchApp.fetch(url);
    if (!response) {
      return null;
    }
    var xml = XmlService.parse(response.getContentText());
    if (!xml) {
      return null;
    }
    var x = response.getContentText();
    var items = xml.getRootElement().getChild("Items").getChildren("Item");
    if (items.length == 0) {
      return [];
    }
    var infos = [];
    items.forEach(function(item, index){
      var info = {};
      info.code = jan;
      if (!info.code) {
        info.code = item.getChildText("idbn");
      }
      info.title = item.getChildText("title");
      info.author = item.getChildText("author");
      info.artist = item.getChildText("artistName");
      info.publisher = item.getChildText("publisherName");
      info.publisher = item.getChildText("label");
      var date = item.getChildText("salesDate");
      if (date) {
        info.date = dayjs.dayjs(date, "YYYY年MM月DD日").format("YYYY/MM/DD");
      }
      var price = item.getChildText("itemPrice");
      info.price = price;
      infos.push(info);
    });
    return infos;
  }
  catch(e) {
    return null;
  }
}

// Google Books のデータベースから情報を取得
//
function getInfosFromGoogle(isbn, keyword) {
  var url = 'https://www.googleapis.com/books/v1/volumes?country=JP';
  if (isbn) {
    url += "&q=isbn:" + isbn;
  }
  if (keyword) {
    url += "&q=" + encodeURIComponent(keyword);
  }
  try {
    var response = UrlFetchApp.fetch(url);
    if (!response) {
      return null;
    }
    var json = JSON.parse(response.getContentText());
    if (!json) {
      return null;
    }
    if (!json.items) {
      return null;
    }
    var items = json.items;
    var infos = [];
    items.forEach(function(item, index){
      var info = {};
      info.code = isbn;
      if (!info.code) {
        info.code = item.volumeInfo.industryIdentifiers ? item.volumeInfo.industryIdentifiers[0].identifier : null;
      }
      info.title = item.volumeInfo.title;
      info.author = item.volumeInfo.authors ? item.volumeInfo.authors.join(";") : null;
      info.publisher = item.volumeInfo.publisher;
      info.date = item.volumeInfo.publishedDate ? dayjs.dayjs(item.volumeInfo.publishedDate).format("YYYY/MM/DD") : null;
      infos.push(info);
    });
    return infos;
  }
  catch(e) {
    return null;
  }
}

// Amazon の検索結果から情報を取得
//
function getInfoFromAmazon(jan) {
  var url = 'https://www.amazon.co.jp/gp/search?field-keywords=' + jan;
  try {
    var response = UrlFetchApp.fetch(url);
    if (!response) {
      return null;
    }
    var text = response.getContentText();
    var results = text.match(/<a.*?<\/a>/g);
    var info = {};
    var infos = [];
    results.forEach(function(value){
      if (value.match(/class.*?s-access-detail-page/g)) {
        var doc = XmlService.parse(value);
        var info = {};
        var url = doc.getRootElement().getAttribute('href').getValue();
        if (url) {
          var response = UrlFetchApp.fetch(url);
          if (!response) {
            return null;
          }
          var text = response.getContentText();
          var results = text.match(/<span.*?<\/span>/g);
          var authors = [];
          results.forEach(function(value){
            if (value.match(/id.*?productTitle/g)) {
              var doc = XmlService.parse(value);
              info.title = doc.getRootElement().getText();
            }
            if (value.match(/class.*?author/g)) {
              var doc = XmlService.parse(value);
              authors.push(doc.getRootElement().getChildren()[0].getText());
            }
          });
          info.author = authors.join(";");
        }
        //↑作成途中
        infos.push(info);
      }
    });
    return infos;
  }
  catch(e) {
    return null;
  }
}

// OpenBD の検索結果から情報を取得
//
function getInfosFromOpenDB(isbn) {
  var url = "https://api.openbd.jp/v1/get?isbn=" + isbn;
  try {
    var response = UrlFetchApp.fetch(url);
    if (!response) {
      return null;
    }
    var json = JSON.parse(response.getContentText());
    if (!json) {
      return null;
    }
    var items = json;
    var infos = [];
    items.forEach(function(item, index){
      var info = {};
      info.code = isbn;
      var title = item.summary.title;
      var volume = item.summary.volume;
      if (volume) title += " (" + volume + ")";
      info.title = title;
      info.author = item.summary.author;
      info.publisher = item.summary.publisher;
      var date = item.summary.pubdate;
      if (date) {
        info.date = dayjs.dayjs(date).format("YYYY/MM/DD");
      }
      var price = item.onix.ProductSupply.SupplyDetail.Price[0].PriceAmount;
      info.price = price;
      infos.push(info);
    });
    return infos;
  }
  catch(e) {
    return null;
  }
}

function t() {
  var infos = getInfos("4988104118615", "");
  Logger.log(JSON.stringify(infos));
}

Object.isEmpty = function(value) {
  if (!value) return true;
  if (value == "") return true;
  if (Object.keys(value).length == 0) return true;
  return false; 
}

