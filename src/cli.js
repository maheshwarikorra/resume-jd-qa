#!/usr/bin/env node
import { readFile, stat } from 'node:fs/promises';
let config;
try {
  ({ config } = await import('./config.js'));
} catch (error) {
  if (error && error.name === 'EnvValidationError' && Array.isArray(error.errors)) {
    console.error(error.errors.join('\n'));
    process.exit(1);
  }
  throw error;
}
import { analyzeResume } from './score.js';
async function readLimited(path) {
  const info = await stat(path);
  if (info.size > Number(config.MAX_INPUT_BYTES)) throw new Error(`${path} exceeds MAX_INPUT_BYTES (${config.MAX_INPUT_BYTES}).`);
  return readFile(path, 'utf8');
}
const args = process.argv.slice(2);
const pretty = args.includes('--pretty');
const [resumePath, jobPath, ...extra] = args.filter((arg) => arg !== '--pretty');
if (!resumePath || !jobPath || extra.length > 0) {
  console.error('Usage: resume-jd-qa <resume.txt> <job-description.txt> [--pretty]');
  process.exit(2);
}
try {
  const [resumeText, jobText] = await Promise.all([readLimited(resumePath), readLimited(jobPath)]);
  const result = analyzeResume(resumeText, jobText);
  // The default output is already indented; --pretty makes that explicit
  // without changing the format existing callers parse.
  console.log(JSON.stringify(result, null, pretty ? 2 : 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
