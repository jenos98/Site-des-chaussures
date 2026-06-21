import re
import json

def extract_products(filename, target_file_url):
    try:
        with open(filename, 'r') as f:
            html = f.read()
    except:
        return []
    
    # Simple regex to get product info
    pattern = re.compile(r'<img\s+src="([^"]+)".*?<h3>(.*?)</h3>.*?<div class="price">\$([0-9.]+)', re.IGNORECASE | re.DOTALL)
    products = []
    seen = set()
    for match in pattern.finditer(html):
        img_src, name, price = match.groups()
        if name not in seen:
            seen.add(name)
            products.append({
                "name": name.strip(),
                "price": float(price),
                "img": img_src.strip(),
                "link": target_file_url
            })
    return products

homme = extract_products('/home/jenos/Bureau/stp/Site des chaussures/homme.html', 'homme.html')
femme = extract_products('/home/jenos/Bureau/stp/Site des chaussures/femme.html', 'femme.html')

all_products = homme + femme
js_content = "const globalProducts = " + json.dumps(all_products, indent=2) + ";\n"
with open('/home/jenos/Bureau/stp/Site des chaussures/javascript/products.js', 'w') as f:
    f.write(js_content)
