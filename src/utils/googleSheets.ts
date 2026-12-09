import { formatReceiptDate, Transaction } from '../types';

export interface DriveSpreadsheetFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SheetTabInfo {
  sheetId: number;
  title: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  sheets: SheetTabInfo[];
}

function escapeSheetTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

async function handleApiResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Google API error (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) {
        message = errJson.error.message;
      }
    } catch {
      // Keep status message
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function listSpreadsheets(
  accessToken: string
): Promise<DriveSpreadsheetFile[]> {
  const params = new URLSearchParams({
    q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
    fields: 'files(id,name,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '25',
  });
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await handleApiResponse<{ files?: DriveSpreadsheetFile[] }>(res);
  return data.files || [];
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,properties.title,sheets.properties`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await handleApiResponse<{
    spreadsheetId: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(res);

  const sheets: SheetTabInfo[] = (data.sheets || [])
    .map((s) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title || 'Sheet',
    }))
    .filter((s) => Boolean(s.title));

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    sheets,
  };
}

export async function readSheetValues(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<string[][]> {
  const range = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1:I100`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await handleApiResponse<{ values?: string[][] }>(res);
  return data.values || [];
}

export function buildTransactionRows(
  transactions: Transaction[],
  includeHeader: boolean
): string[][] {
  const header = [
    'Date',
    'Recipient',
    'UPI ID',
    'Type',
    'Amount (INR)',
    'Status',
    'Bank',
    'Note',
    'UPI Txn ID',
  ];

  const rows = transactions.map((tx) => [
    formatReceiptDate(tx.timestamp),
    tx.recipientName,
    tx.upiId,
    tx.type === 'received' ? 'Received' : 'Sent',
    String(tx.amount),
    tx.status,
    `${tx.bankName} (${tx.bankLast4})`,
    tx.note || '',
    tx.upiTxnId,
  ]);

  return includeHeader ? [header, ...rows] : rows;
}

export async function createTransactionsSpreadsheet(
  accessToken: string,
  title: string,
  transactions: Transaction[]
): Promise<{ spreadsheetId: string; title: string; sheetTitle: string }> {
  const sheetTitle = 'Transactions';
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: title.trim() || 'Google Pay Transactions' },
      sheets: [{ properties: { title: sheetTitle } }],
    }),
  });

  const created = await handleApiResponse<{
    spreadsheetId: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  }>(createRes);

  const actualTab = created.sheets?.[0]?.properties?.title || sheetTitle;
  const values = buildTransactionRows(transactions, true);

  const range = encodeURIComponent(`${escapeSheetTitle(actualTab)}!A1`);
  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      created.spreadsheetId
    )}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );
  await handleApiResponse(updateRes);

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || title,
    sheetTitle: actualTab,
  };
}

export async function syncTransactionsToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  transactions: Transaction[],
  mode: 'append' | 'replace'
): Promise<void> {
  if (mode === 'replace') {
    const clearRange = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1:Z1000`);
    const clearRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${clearRange}:clear`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    await handleApiResponse(clearRes);

    const putRange = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1`);
    const putRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${putRange}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: buildTransactionRows(transactions, true) }),
      }
    );
    await handleApiResponse(putRes);
    return;
  }

  // Append mode
  const existing = await readSheetValues(accessToken, spreadsheetId, sheetTitle);
  const includeHeader = existing.length === 0;
  const appendRange = encodeURIComponent(`${escapeSheetTitle(sheetTitle)}!A1`);
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: buildTransactionRows(transactions, includeHeader),
      }),
    }
  );
  await handleApiResponse(appendRes);
}
