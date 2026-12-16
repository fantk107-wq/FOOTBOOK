const db = require('../db/database');

// GET /api/users (Admin uniquement)
exports.getAllUsers = (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, name, email, phone, role, is_active, created_at
      FROM users
      ORDER BY created_at DESC
    `).all();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};

// PATCH /api/users/:id/status (Admin uniquement)
exports.updateUserStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (is_active === undefined || ![0, 1, true, false].includes(is_active)) {
      return res.status(400).json({ error: 'Le champ is_active doit être 0 ou 1.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé.' });
    }

    // On ne peut pas désactiver un admin
    if (user.role === 'admin' && !is_active) {
      return res.status(400).json({ error: 'Impossible de désactiver un administrateur.' });
    }

    const value = is_active ? 1 : 0;
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(value, id);

    res.json({
      message: `Compte ${value === 1 ? 'activé' : 'désactivé'} avec succès.`,
      is_active: value,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};