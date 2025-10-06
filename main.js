#!/usr/bin/env node
import { Command } from 'commander';
import fs from 'fs';
import path from 'path';

const program = new Command();

// Оголошуємо всі параметри
program
  .option('-i, --input <path>', 'Path to input JSON file (required)')
  .option('-o, --output <path>', 'Path to output file (optional)')
  .option('-d, --display', 'Display result in console (optional)')
  .option('-m, --mfo', 'Display MFO code before bank name')
  .option('-n, --normal', 'Show only banks with COD_STATE = 1');

program.parse(process.argv);
const options = program.opts();

// Перевірки згідно з умовою
if (!options.input) {
  console.error('Please, specify input file');
  process.exit(1);
}

const inputPath = path.resolve(options.input);

if (!fs.existsSync(inputPath)) {
  console.error('Cannot find input file');
  process.exit(1);
}

// Читання JSON-файлу
let data;
try {
  const jsonData = fs.readFileSync(inputPath, 'utf8');
  data = JSON.parse(jsonData);
} catch (error) {
  console.error('Error reading or parsing input file:', error.message);
  process.exit(1);
}

// Якщо не масив тоді перетворюємо в масив
if (!Array.isArray(data)) {
  data = Object.values(data);
}

// Якщо задано --normal → фільтруємо COD_STATE = 1
if (options.normal) {
  data = data.filter(bank => Number(bank.COD_STATE) === 1);
}

// Формуємо рядки для виводу
const lines = data.map(bank => {
  const mfo = bank.MFO || '';
  const name =
    bank.SHORTNAME ||     // коротка назва (є у тебе)
    bank.FULLNAME ||      // повна назва
    bank.NAME ||          // резерв (на випадок інших варіантів)
    'Unknown Bank';
  return options.mfo ? `${mfo} ${name}` : name;
});


// Формуємо фінальний текст
const result = lines.join('\n');

// Якщо вказано --output записуємо у файл
if (options.output) {
  try {
    fs.writeFileSync(path.resolve(options.output), result, 'utf8');
  } catch (error) {
    console.error('Error writing output file:', error.message);
    process.exit(1);
  }
}

// Якщо вказано --display виводимо у консоль
if (options.display) {
  console.log(result);
}

// Якщо не вказано ні output ні display то нічого не робимо
