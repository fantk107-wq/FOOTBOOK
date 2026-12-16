const db = require('../db/database');

// GET /api/stats/owner (Owner uniquement)
// Renvoie les statistiques du propriétaire connecté
exports.getOwnerStats = (req, res) => {
  try {
    const ownerId = req.user.id;

    const terrainsCount = db.prepare(
      'SELECT COUNT(*) as count FROM terrains WHERE owner_id = ?'
    ).get(ownerId).count;

    const totalReservations = db.prepare(`
      SELECT COUNT(*) as count FROM reservations r
      JOIN terrains t ON r.terrain_id = t.id
      WHERE t.owner_id = ?
    `).get(ownerId).count;

    const pendingReservations = db.prepare(`
      SELECT COUNT(*) as count FROM reservations r
      JOIN terrains t ON r.terrain_id = t.id
      WHERE t.owner_id = ? AND r.status = 'pending'
    `).get(ownerId).count;

    const confirmedReservations = db.prepare(`
      SELECT COUNT(*) as count FROM reservations r
      JOIN terrains t ON r.terrain_id = t.id
      WHERE t.owner_id = ? AND r.status = 'confirmed'
    `).get(ownerId).count;

    res.json({
      terrainsCount,
      totalReservations,
      pendingReservations,
      confirmedReservations,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};
// GET /api/stats/admin (Admin uniquement)
exports.getAdminStats = (req, res) => {
  try {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const totalClients = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'client'").get().count;
    const totalOwners = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'owner'").get().count;
    const totalTerrains = db.prepare('SELECT COUNT(*) as count FROM terrains').get().count;
    const pendingTerrains = db.prepare("SELECT COUNT(*) as count FROM terrains WHERE status = 'pending'").get().count;
    const totalReservations = db.prepare('SELECT COUNT(*) as count FROM reservations').get().count;

    res.json({
      totalUsers,
      totalClients,
      totalOwners,
      totalTerrains,
      pendingTerrains,
      totalReservations,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};