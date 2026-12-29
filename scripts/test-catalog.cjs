const fs=require('node:fs'), assert=require('node:assert/strict');
const db=new (require('node:sqlite').DatabaseSync)(':memory:');
const {applyCatalogPolicy}=require('../src/lib/db/catalog-policy');
db.exec(fs.readFileSync('src/lib/db/schema-sql.ts','utf8').split(String.fromCharCode(96))[1]);
db.exec('PRAGMA recursive_triggers=ON');
for(const id of ['author','glow-beauty-case']){
 db.prepare("INSERT INTO users(id,email,password_hash,created_at,updated_at) VALUES(?,?,'x','now','now')").run(id,id);
 db.prepare("INSERT INTO profiles(id,user_id,slug,display_name,created_at,updated_at) VALUES(?,?,?,?,'now','now')").run(id,id,id,id);
}
const add=db.prepare("INSERT INTO books(id,slug,author_profile_id,submitted_by_user_id,title,description,genre,status,created_at,updated_at,cover_url,retailer_links_json) VALUES(?,?,?,'author','Skin Confidence','desc','genre','published','now','now',?,?)");
add.run('1','1','glow-beauty-case','','{}');
add.run('2','2','author','https://cdn.shopify.com/s/files/1/other/files/book.jpg','{}');
applyCatalogPolicy(db);
add.run('3','3','author','https://cdn.shopify.com/s/files/1/0786/0879/3934/files/book.jpg','{}');
add.run('4','4','author','',JSON.stringify({link:'https://glowbeautycase.co.uk/products/book'}));
db.exec("UPDATE books SET status='published'; UPDATE profiles SET is_public=1");
const check=()=>{assert.deepEqual(db.prepare("SELECT id FROM books WHERE status='published'").all().map(r=>r.id),['2']);assert.deepEqual(db.prepare('SELECT slug FROM profiles WHERE is_public=1').all().map(r=>r.slug),['author']);};
check();applyCatalogPolicy(db);check();
assert.match(fs.readFileSync('src/components/layout/SiteShell.tsx','utf8'),/ORBITTECH_URL = "https:\/\/orbittech\.com\.ng\/"/);
console.log('PASS: existing listings, synced covers, retailer links, re-publication, unrelated books and footer');
