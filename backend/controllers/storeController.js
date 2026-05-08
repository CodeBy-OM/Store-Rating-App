const pool = require('../config/db');

// Get all stores for normal user with their own rating
const getStoresForUser = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
    const userId = req.user.id;

    const allowedSorts = ['name', 'address', 'avg_rating'];
    const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let query = `
      SELECT s.id, s.name, s.email, s.address,
        ROUND(AVG(r.rating), 2) as avg_rating,
        COUNT(r.id) as total_ratings,
        ur.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = ?
      WHERE 1=1
    `;
    const params = [userId];

    if (name) { query += ' AND s.name LIKE ?'; params.push(`%${name}%`); }
    if (address) { query += ' AND s.address LIKE ?'; params.push(`%${address}%`); }

    query += ` GROUP BY s.id, ur.rating ORDER BY ${safeSort === 'avg_rating' ? 'avg_rating' : `s.${safeSort}`} ${safeOrder}`;

    const [stores] = await pool.query(query, params);
    res.json(stores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching stores.' });
  }
};

// Submit or update rating
const submitRating = async (req, res) => {
  try {
    const { store_id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const [store] = await pool.query('SELECT id FROM stores WHERE id = ?', [store_id]);
    if (store.length === 0) return res.status(404).json({ message: 'Store not found.' });

    await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = ?, updated_at = CURRENT_TIMESTAMP`,
      [userId, store_id, rating, rating]
    );

    res.json({ message: 'Rating submitted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error submitting rating.' });
  }
};

// Get owner dashboard data
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const [stores] = await pool.query('SELECT * FROM stores WHERE owner_id = ?', [ownerId]);
    if (stores.length === 0) {
      return res.json({ store: null, avgRating: null, raters: [] });
    }

    const store = stores[0];

    const [[{ avgRating }]] = await pool.query(
      'SELECT ROUND(AVG(rating), 2) as avgRating FROM ratings WHERE store_id = ?',
      [store.id]
    );

    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = ?
       ORDER BY r.updated_at DESC`,
      [store.id]
    );

    res.json({ store, avgRating, raters });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching owner dashboard.' });
  }
};

module.exports = { getStoresForUser, submitRating, getOwnerDashboard };
