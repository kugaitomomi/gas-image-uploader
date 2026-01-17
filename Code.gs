// 保存先フォルダが入っている「親フォルダ」のIDを指定
const PARENT_FOLDER_ID = '1HTR4eSXqo2FwyyciagEGzmUxTmWGc7bS';

  // ※公開用のためWebhook URLを伏せています
const CHAT_WEBHOOK_URL = "YOUR_CHAT_WEBHOOK_URL";

/**
 * Webアプリにアクセスした際に実行される関数
 */
function doGet() {
  return HtmlService.createTemplateFromFile('index')
      .evaluate()
      .setTitle('画像アップローダー')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * ドロップダウン用のフォルダリストを取得
 */
function getFolderList() {
  try {
    const parentFolder = DriveApp.getFolderById(PARENT_FOLDER_ID);
    //共有ドライブ内のフォルダも取得できるように設定
    const folders = parentFolder.getFolders();
    const list = []; // 変数名の頭文字を小文字に統一
    
    while (folders.hasNext()) {
      const folder = folders.next();
      list.push({name: folder.getName(), id: folder.getId()});
    }

    //デバッグ用：フォルダが０件の場合の通知
    if(list.length === 0) {
      return [{name: "フォルダが見つかりません（IDを確認してください）", id: ""}];
    }

    // フォルダ名順に並び替え（任意）
    list.sort((a, b) => a.name.localeCompare(b.name));

    return list;
} catch(e) {
    return [{name: "エラー：" + e.toString(), id: ""}];
}
}

/**
 * ファイルをBase64形式で受け取り、指定フォルダに保存
 */
function uploadFile(data, fileName, folderId) {
  try {
    const folder = DriveApp.getFolderById(folderId);
    
    // データURLからContentTypeと実データを分離
    const contentType = data.substring(5, data.indexOf(';'));
    const bytes = Utilities.base64Decode(data.split(',')[1]);
    const blob = Utilities.newBlob(bytes, contentType, fileName);
    
    const file = folder.createFile(blob);
    const folderUrl = "https://drive.google.com/drive/folders/" + folderId

    sendToChat(file.getName(), folderUrl);

    //ファイルのURLを取得して返す
    //const folderUrl = "https://drive.google.com/drive/folders/" + folderId;

    return {
      message: "アップロード完了: " + file.getName(),
      fileName: file.getName(),
      folderName: folder.getName(),
      url: folderUrl
    } 
  } catch (e) {
    return "エラー: " + e.toString();
  }
}

/**
 * 【追加】Google Chatに通知を送る関数
 */

function sendToChat(fileName, folderUrl) {
  if(!CHAT_WEBHOOK_URL) return;

  const message = {
    // ※公開用のためユーザー名を伏せています
    "text": "@user_name1 @user_name2 \n" +
    "パス画像をアップしました。 \n" + 
    "・ファイル名:" + fileName + "\n" +
    "保存先：" + folderUrl
  };

  const options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(message)
  };

  UrlFetchApp.fetch(CHAT_WEBHOOK_URL, options);

  }