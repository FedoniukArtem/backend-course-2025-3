import { Command } from 'commander';
import fs from 'fs';
import path from 'path';

const program = new Command();

program
  .option('-i, --input <path>', 'Path to input JSON file')
  .option('-o, --output <path>', 'Path to output file')
  .option('-d, --display', 'Display result in console');

program.parse(process.argv);
const options = program.opts();

if (!options.input) {
  console.error('Please, specify input file');
  process.exit(1);
}

const inputPath = path.resolve(options.input);

if (!fs.existsSync(inputPath)) {
  console.error('Cannot find input file');
  process.exit(1);
}

// Якщо не вказано -d або -o, програма нічого не робить
if (!options.display && !options.output) {
  process.exit(0);
}

const data = fs.readFileSync(inputPath, 'utf-8');

if (options.display) {
  console.log(data);
}

if (options.output) {
  fs.writeFileSync(path.resolve(options.output), data);
}

