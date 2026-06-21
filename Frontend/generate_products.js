const fs = require('fs');

function extractProducts(filename) {
    const html = fs.readFileSync(filename, 'utf-8');
    const regex = /<img src="([^"]+)".*?<h3>(.*?)<\/h3>.*?<div class="price">\$([0-9.]+)/g;
    let match;
    const products = [];
    while ((match = regex.exec(html)) !== null) {
        products.push({ img: match[1].replace('../', ''), name: match[2], price: parseFloat(match[3]), link: filename });
    }
    return products;
}

const homme = extractProducts('homme.html');
const femme = extractProducts('femme.html');
const all = [...homme, ...femme];

// Remove duplicates if any (e.g. from swiper loop)
const unique = Array.from(new Set(all.map(a => a.name)))
 .map(name => {
   return all.find(a => a.name === name)
 });

fs.writeFileSync('javascript/products.js', `const globalProducts = ${JSON.stringify(unique, null, 2)};`);
console.log("Products generated:", unique.length);
