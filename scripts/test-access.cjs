const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {resetDatabaseForTesting} = require('../src/lib/db/index.ts');
const {authenticateUser} = require('../src/lib/services/auth.ts');
const {createBookDraft} = require('../src/lib/services/publishing.ts');
const {hashPassword} = require('../src/lib/auth/crypto.ts');
const password = crypto.randomBytes(24).toString('hex');
const email='perrycreativity@gmail.com';
process.env.LVN_SESSION_SECRET=crypto.randomBytes(48).toString('hex');
const db=resetDatabaseForTesting(false);
db.prepare("INSERT INTO users(id,email,password_hash,role,created_at,updated_at) VALUES('owner',?,?,'admin','now','now')").run(email,hashPassword(password));
db.exec("INSERT INTO profiles(id,user_id,slug,display_name,created_at,updated_at) VALUES('p','owner','owner','Admin','now','now')");
assert.throws(()=>authenticateUser({email,password:'bad'}),/Invalid email/);
const {context}=authenticateUser({email,password});
assert.equal(context.user.role,'admin');
for (const role of ['member','author']) {
 const user={...context,user:{...context.user,role}};
 for (const options of [{publishImmediately:true},{scheduledFor:'2027-01-01'}])
   assert.throws(()=>createBookDraft(user,{title:'Review only'},options),/FORBIDDEN/);
}
async function check(){
 const pub=require('../src/app/api/publishing/route.ts');
 const platform=require('../src/app/api/platform/route.ts');
 const req=(action)=>new Request('http://localhost/',{method:'POST',body:JSON.stringify({action})});
 assert.equal((await pub.POST(req('create-book'))).status,401);
 assert.equal((await pub.POST(req('delete-book'))).status,401);
 assert.equal((await platform.GET(new Request('http://localhost/?scope=admin-overview'))).status,401);
 assert.equal((await platform.POST(req('upsert-event'))).status,401);
 console.log('PASS: owner login, wrong password, anonymous publishing and dashboard guards');
}
check().catch(e=>{console.error(e);process.exitCode=1});
