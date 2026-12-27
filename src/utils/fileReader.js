const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const ExcelJS = require('exceljs');

const readCsv = (filePath) => new Promise((resolve, reject) => {
  const rows = [];
  fs.createReadStream(filePath)
    .on('error', reject)
    .pipe(csv({ mapHeaders: ({ header }) => header.replace(/^\uFEFF/, '').trim() }))
    .on('data', (row) => rows.push(row))
    .on('end', () => resolve(rows))
    .on('error', reject);
});

const readXlsx = async (filePath) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const sheet = workbook.worksheets[0];
  const headers = [];
  const rows = [];
  sheet.getRow(1).eachCell((cell, i) => { headers[i] = cell.text.trim(); });
  sheet.eachRow((row, number) => {
    if (number === 1) return;
    const item = {};
    headers.forEach((header, i) => {
      const cell = row.getCell(i);
      item[header] = cell.value instanceof Date ? cell.value.toISOString() : cell.text;
    });
    rows.push(item);
  });
  return rows;
};

module.exports = (filePath, fileName) =>
  path.extname(fileName).toLowerCase() === '.csv' ? readCsv(filePath) : readXlsx(filePath);
