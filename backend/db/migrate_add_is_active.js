const db = require('./database');

console.log('🔄 Migration : ajout de la colonne is_active...');

try {
  // On vérifie si la colonne existe déjà
  const columns = db.prepare("PRAGMA table_info(users)").all();
  const hasIsActive = columns.some(col => col.name === 'is_active');

  if (hasIsActive) {
    console.log('✅ La colonne is_active existe déjà. Rien à faire.');
  } else {
    // On ajoute la colonne avec une valeur par défaut de 1 (actif)
    db.prepare("ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1").run();
    console.log('✅ Colonne is_active ajoutée à la table users.');
    console.log('   Tous les utilisateurs existants sont maintenant actifs par défaut.');
  }
} catch (error) {
  console.error('❌ Erreur lors de la migration:', error.message);
}