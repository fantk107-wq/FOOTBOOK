// backend/db/professionalize-terrains.js
const db = require('./database');

// Catalogue professionnel — on assigne par index aux terrains existants
// (si tu as plus de terrains que d'entrées, on boucle)
const CATALOG = [
  {
    name: 'Complexe Sportif Itaosy Elite',
    description:
      'Terrain synthétique de dernière génération avec éclairage LED, vestiaires et parking sécurisé. Idéal pour les matchs en soirée.',
    location: 'Itaosy, Antananarivo',
    type: '5 contre 5',
    price_per_slot: 80000,
  },
  {
    name: 'Terrain de la Zone Ankadifotsy',
    description:
      'Gazon naturel entretenu chaque semaine, ambiance conviviale, buvette sur place. Parfait pour les tournois du week-end.',
    location: 'Ankadifotsy, Antananarivo',
    type: '7 contre 7',
    price_per_slot: 120000,
  },
  {
    name: 'Foot Arena Analamahitsy',
    description:
      'Terrain couvert avec gazon synthétique haute qualité, éclairage professionnel. Disponible toute l’année, même en saison des pluies.',
    location: 'Analamahitsy, Antananarivo',
    type: '7 contre 7',
    price_per_slot: 100000,
  },
  {
    name: 'Stade Municipal d’Ivato',
    description:
      'Grand terrain homologué pour les matchs 11 contre 11, gradins pour les supporters et éclairage de nuit.',
    location: 'Ivato, Antananarivo',
    type: '11 contre 11',
    price_per_slot: 180000,
  },
  {
    name: 'Mini-Terrain Ambohidratrimo',
    description:
      'Petit terrain synthétique, parfait pour les parties rapides entre amis. Éclairage automatique jusqu’à 22h.',
    location: 'Ambohidratrimo, Antananarivo',
    type: '5 contre 5',
    price_per_slot: 60000,
  },
  {
    name: 'Académie Foot Anosizato',
    description:
      'Terrain pédagogique avec encadrement possible. Gazon synthétique, vestiaires et douches.',
    location: 'Anosizato, Antananarivo',
    type: '7 contre 7',
    price_per_slot: 90000,
  },
  {
    name: 'Foot Park Ambanidia',
    description:
      'Complexe moderne de mini-terrains, ambiance urbaine, éclairage LED dernier cri.',
    location: 'Ambanidia, Antananarivo',
    type: '5 contre 5',
    price_per_slot: 70000,
  },
  {
    name: 'Terrain de Behoririka',
    description:
      'Terrain central, accessible en taxi-be, gazon synthétique neuf, buvette et vestiaires.',
    location: 'Behoririka, Antananarivo',
    type: '7 contre 7',
    price_per_slot: 85000,
  },
];

console.log('🔧 Mise à jour des terrains existants...\n');

const terrains = db.prepare('SELECT id, name FROM terrains ORDER BY id').all();

if (terrains.length === 0) {
  console.log('⚠️  Aucun terrain en base. Rien à faire.');
  process.exit(0);
}

const updateTerrain = db.prepare(`
  UPDATE terrains
  SET name = ?, description = ?, location = ?, type = ?, price_per_slot = ?, status = 'approved'
  WHERE id = ?
`);

const deleteSchedules = db.prepare('DELETE FROM schedules WHERE terrain_id = ?');
const insertSchedule = db.prepare(`
  INSERT INTO schedules (terrain_id, day_of_week, open_time, close_time)
  VALUES (?, ?, ?, ?)
`);

// Transaction pour tout faire d'un coup (rapide + atomique)
const tx = db.transaction(() => {
  terrains.forEach((terrain, idx) => {
    const data = CATALOG[idx % CATALOG.length];

    updateTerrain.run(
      data.name,
      data.description,
      data.location,
      data.type,
      data.price_per_slot,
      terrain.id
    );

    // Horaires 08:00 → 22:00 pour les 7 jours
    deleteSchedules.run(terrain.id);
    for (let day = 0; day <= 6; day++) {
      insertSchedule.run(terrain.id, day, '08:00', '22:00');
    }

    console.log(`  ✓ #${terrain.id}  ${terrain.name}  →  ${data.name}`);
  });
});

tx();

console.log('\n✅ Terrains professionnalisés et approuvés.');
console.log('   → Tous visibles sur l’accueil avec des horaires 08h-22h.');