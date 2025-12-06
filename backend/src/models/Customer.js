const pool = require('../config/database');

const Customer = {
  getAll: async () => {
    const result = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
    return result.rows;
  },

  getById: async (id) => {
    const result = await pool.query('SELECT * FROM customers WHERE id = $1', [id]);
    return result.rows[0];
  },

  create: async (customer) => {
    const { name, email, phone, address, city, state, zip_code } = customer;
    const result = await pool.query(
      'INSERT INTO customers (name, email, phone, address, city, state, zip_code) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [name, email, phone, address, city, state, zip_code]
    );
    return result.rows[0];
  },

  update: async (id, customer) => {
    const { name, email, phone, address, city, state, zip_code } = customer;
    const result = await pool.query(
      'UPDATE customers SET name = $1, email = $2, phone = $3, address = $4, city = $5, state = $6, zip_code = $7, updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [name, email, phone, address, city, state, zip_code, id]
    );
    return result.rows[0];
  },

  delete: async (id) => {
    await pool.query('DELETE FROM customers WHERE id = $1', [id]);
  },
};

module.exports = Customer;
