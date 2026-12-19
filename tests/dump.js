// Carga content.js en Node y lo imprime como JSON para el validador de Python.
const fs = require('fs');
const path = require('path');
global.window = {};
eval(fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8'));
eval(fs.readFileSync(path.join(__dirname, '..', 'content-extra.js'), 'utf8'));
eval(fs.readFileSync(path.join(__dirname, '..', 'content-learn.js'), 'utf8'));
eval(fs.readFileSync(path.join(__dirname, '..', 'content-spec.js'), 'utf8'));
process.stdout.write(JSON.stringify(window.TRAZA_CONTENT));
