/** Keep this merchant out of public listings, including subsequent imports. */
/** @param {import('node:sqlite').DatabaseSync} db */
function applyCatalogPolicy(db) {
  const match = prefix => `(
    ${prefix}author_profile_id IN (SELECT id FROM profiles WHERE lower(slug)='glow-beauty-case')
    OR lower(${prefix}cover_url) LIKE 'https://cdn.shopify.com/s/files/1/0786/0879/3934/%'
    OR lower(${prefix}retailer_links_json) LIKE '%https://glowbeautycase.co.uk/%'
  )`;
  db.exec('SAVEPOINT catalog_policy');
  try {
    for (const op of ['INSERT','UPDATE']) {
      db.exec(`CREATE TRIGGER IF NOT EXISTS lvn_merchant_books_v1_${op}
        AFTER ${op} ON books WHEN NEW.status <> 'archived' AND ${match('NEW.')}
        BEGIN UPDATE books SET status='archived' WHERE id=NEW.id; END;
        CREATE TRIGGER IF NOT EXISTS lvn_merchant_profile_v1_${op}
        AFTER ${op} ON profiles WHEN lower(NEW.slug)='glow-beauty-case'
        BEGIN
          UPDATE profiles SET is_public=0 WHERE id=NEW.id AND is_public<>0;
          UPDATE books SET status='archived' WHERE author_profile_id=NEW.id AND status<>'archived';
        END;`);
    }
    db.exec(`UPDATE books SET status='archived' WHERE status<>'archived' AND ${match('')};
      UPDATE profiles SET is_public=0 WHERE lower(slug)='glow-beauty-case' AND is_public<>0;
      RELEASE catalog_policy;`);
  } catch (error) {
    db.exec('ROLLBACK TO catalog_policy; RELEASE catalog_policy');
    throw error;
  }
}
module.exports = { applyCatalogPolicy };
