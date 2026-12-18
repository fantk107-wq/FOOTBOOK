const db = require('./database');
const bcrypt = require('bcryptjs');

console.log('🌱 Insertion des données de test...');

const adminPass = bcrypt.hashSync('admin123', 10);
const ownerPass = bcrypt.hashSync('owner123', 10);
const clientPass = bcrypt.hashSync('client123', 10);

// Utilisateurs
db.prepare(`INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`)
  .run('Admin FootBook', 'admin@footbook.mg', adminPass, '+261340000000', 'admin');

db.prepare(`INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`)
  .run('Rakoto Propriétaire', 'rakoto@footbook.mg', ownerPass, '+261341111111', 'owner');

db.prepare(`INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`)
  .run('Rabe Client', 'rabe@footbook.mg', clientPass, '+261342222222', 'client');

// Terrains professionnels (tous approuvés, owner = Rakoto id 2)
const terrains = [
  {
    name: 'Complexe Sportif Itaosy Elite',
    description: 'Terrain synthétique de dernière génération avec éclairage LED, vestiaires et parking sécurisé. Idéal pour les matchs en soirée.',
    location: 'Itaosy, Antananarivo',
    type: '5 contre 5',
    price: 80000,
  },
  {
    name: 'Terrain de la Zone Ankadifotsy',
    description: 'Gazon naturel entretenu chaque semaine, ambiance conviviale, buvette sur place. Parfait pour les tournois du week-end.',
    location: 'Ankadifotsy, Antananarivo',
    type: '7 contre 7',
    price: 120000,
  },
  {
    name: 'Foot Arena Analamahitsy',
    description: 'Terrain couvert avec gazon synthétique haute qualité, éclairage professionnel. Disponible toute l’année, même en saison des pluies.',
    location: 'Analamahitsy, Antananarivo',
    type: '7 contre 7',
    price: 100000,
  },
  {
    name: 'Stade Municipal d’Ivato',
    description: 'Grand terrain homologué pour les matchs 11 contre 11, gradins pour les supporters et éclairage de nuit.',
    location: 'Ivato, Antananarivo',
    type: '11 contre 11',
    price: 180000,
  },
];

const insertTerrain = db.prepare(`
  INSERT INTO terrains (owner_id, name, description, location, type, price_per_slot, status)
  VALUES (?, ?, ?, ?, ?, ?, 'approved')
`);

const insertSchedule = db.prepare(`
  INSERT INTO schedules (terrain_id, day_of_week, open_time, close_time)
  VALUES (?, ?, ?, ?)
`);

terrains.forEach((t) => {
  const result = insertTerrain.run(2, t.name, t.description, t.location, t.type, t.price);
  for (let day = 0; day <= 6; day++) {
    insertSchedule.run(result.lastInsertRowid, day, '08:00', '22:00');
  }
});

console.log('✅ Données de test insérées avec succès !');