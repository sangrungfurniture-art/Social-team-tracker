import { Member, Task, Content, Idea, Activity } from '../types';

export const APPS_SCRIPT_CODE = `/**
 * Google Apps Script backend for Social Team Tracker
 * 
 * Instructions:
 * 1. Open Google Sheets (sheets.google.com) and create a new sheet.
 * 2. Click Extensions > Apps Script.
 * 3. Delete any code in Code.gs and paste this script.
 * 4. Click Save (Disk icon).
 * 5. Click Deploy > New deployment.
 * 6. Select "Web app" as the deployment type.
 * 7. Set Description: "Social Team Tracker API"
 * 8. Set Execute as: "Me" (your email)
 * 9. Set Who has access: "Anyone" (This is crucial to allow requests without login!)
 * 10. Click Deploy, grant permissions if prompted, and COPY the "Web app URL".
 * 11. Paste this URL into the Profile tab in the application.
 */

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ['Members', 'Tasks', 'Contents', 'Ideas', 'Activities'];
  var data = {};
  
  sheets.forEach(function(sheetName) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      // Create headers
      if (sheetName === 'Members') {
        sheet.appendRow(['id', 'nickname', 'role', 'avatarColor']);
      } else if (sheetName === 'Tasks') {
        sheet.appendRow(['id', 'title', 'description', 'assigneeId', 'dueDate', 'link', 'status', 'isUrgent']);
      } else if (sheetName === 'Contents') {
        sheet.appendRow(['id', 'title', 'platform', 'postDate', 'status', 'link']);
      } else if (sheetName === 'Ideas') {
        sheet.appendRow(['id', 'title', 'category', 'description', 'creatorName', 'votes']);
      } else if (sheetName === 'Activities') {
        sheet.appendRow(['id', 'text', 'timestamp', 'type']);
      }
    }
    
    var rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) {
      data[sheetName.toLowerCase()] = [];
      return;
    }
    
    var headers = rows[0];
    var list = [];
    for (var i = 1; i < rows.length; i++) {
      var row = rows[i];
      var item = {};
      for (var j = 0; j < headers.length; j++) {
        var val = row[j];
        if (val === 'true') val = true;
        if (val === 'false') val = false;
        item[headers[j]] = val;
      }
      list.push(item);
    }
    data[sheetName.toLowerCase()] = list;
  });
  
  var response = ContentService.createTextOutput(JSON.stringify({ status: 'success', data: data }))
    .setMimeType(ContentService.MimeType.JSON);
    
  return response;
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Invalid JSON: ' + err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  var action = payload.action;
  
  if (action === 'sync') {
    var sheetsData = {
      'Members': payload.members,
      'Tasks': payload.tasks,
      'Contents': payload.contents,
      'Ideas': payload.ideas,
      'Activities': payload.activities
    };
    
    Object.keys(sheetsData).forEach(function(sheetName) {
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
      }
      sheet.clear();
      
      var items = sheetsData[sheetName];
      if (items && items.length > 0) {
        var headers = Object.keys(items[0]);
        sheet.appendRow(headers);
        
        items.forEach(function(item) {
          var row = headers.map(function(h) {
            var val = item[h];
            if (val === null || val === undefined) return '';
            return String(val);
          });
          sheet.appendRow(row);
        });
      } else {
        if (sheetName === 'Members') sheet.appendRow(['id', 'nickname', 'role', 'avatarColor']);
        else if (sheetName === 'Tasks') sheet.appendRow(['id', 'title', 'description', 'assigneeId', 'dueDate', 'link', 'status', 'isUrgent']);
        else if (sheetName === 'Contents') sheet.appendRow(['id', 'title', 'platform', 'postDate', 'status', 'link']);
        else if (sheetName === 'Ideas') sheet.appendRow(['id', 'title', 'category', 'description', 'creatorName', 'votes']);
        else if (sheetName === 'Activities') sheet.appendRow(['id', 'text', 'timestamp', 'type']);
      }
    });
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'success', message: 'Synced successfully' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Unknown action' }))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

export async function fetchFromGoogleSheets(scriptUrl: string): Promise<any> {
  const response = await fetch(scriptUrl, {
    method: 'GET',
    mode: 'cors',
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const result = await response.json();
  if (result.status === 'success') {
    return result.data;
  }
  throw new Error(result.message || 'Failed to fetch from sheets');
}

export async function syncToGoogleSheets(
  scriptUrl: string,
  data: {
    members: Member[];
    tasks: Task[];
    contents: Content[];
    ideas: Idea[];
    activities: Activity[];
  }
): Promise<boolean> {
  // To avoid CORS issues with post on simple Apps Script, we use text/plain
  // since Apps Script ignores Content-Type anyway and accepts parse on POST
  const response = await fetch(scriptUrl, {
    method: 'POST',
    mode: 'cors',
    body: JSON.stringify({
      action: 'sync',
      ...data,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const result = await response.json();
  return result.status === 'success';
}
