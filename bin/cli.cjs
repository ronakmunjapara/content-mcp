#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

const packageRoot = path.join(__dirname, '..');
const serverPath = path.join(packageRoot, 'dist', 'server.js');

const child = spawn('node', [serverPath, ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: false,
});

child.on('exit', (code) => {
  process.exit(code || 0);
});

child.on('error', (err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
