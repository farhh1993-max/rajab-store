#!/usr/bin/env node
/**
 * build.js — يولّد صفحات المنتجات الثابتة من products.json
 *
 *   node build.js
 *
 * - يقرأ products.json
 * - يعمل نسخة من product.html في p/<id>/index.html لكل منتج
 * - يحدّث 404.html (عشان أي منتج جديد يشتغل من غير build)
 *
 * مفيش أي مكتبات خارجية.
 */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const productsFile = path.join(root, 'products.json');
const templateFile = path.join(root, 'product.html');

function fail(msg) {
  console.error('✗ ' + msg);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
} catch (err) {
  fail('products.json فيه غلط: ' + err.message);
}

if (!data.store || !data.store.name) fail('products.json ناقصه store.name');
if (!data.store.whatsapp) fail('products.json ناقصه store.whatsapp (رقم الواتساب بالكود الدولي)');
if (!Array.isArray(data.products) || !data.products.length) fail('products.json مفيهوش منتجات');

const seen = new Set();
for (const p of data.products) {
  if (!p.id) fail('فيه منتج من غير id');
  if (!/^[a-z0-9-]+$/.test(p.id)) fail('الـ id لازم يكون حروف إنجليزي صغيرة وأرقام وشرطات فقط: ' + p.id);
  if (seen.has(p.id)) fail('الـ id مكرر: ' + p.id);
  seen.add(p.id);
  if (p.price == null || isNaN(Number(p.price))) fail('المنتج ' + p.id + ' سعره مش رقم');
  if (!Array.isArray(p.images) || !p.images.length) fail('المنتج ' + p.id + ' مفيهوش صور');
  for (const img of p.images) {
    if (!fs.existsSync(path.join(root, img))) {
      console.warn('! تحذير: الصورة مش موجودة: ' + img + ' (المنتج ' + p.id + ')');
    }
  }
}

const template = fs.readFileSync(templateFile, 'utf8');

// صفحة ثابتة لكل منتج: /p/<id>/
for (const p of data.products) {
  const dir = path.join(root, 'p', p.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), template);
}

// أي لينك جديد /p/<id> يشتغل قبل الـ build الجاي
fs.writeFileSync(path.join(root, '404.html'), template);

console.log('✓ ' + data.products.length + ' صفحة منتج اتعملت في /p/');
data.products.forEach((p) => console.log('  · /p/' + p.id + '/'));
console.log('✓ 404.html اتحدّث');
