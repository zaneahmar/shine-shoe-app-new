const pool = require('../config/database');

const Product = {
  getAll: async () => {
    const result = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    return result.rows;
  },

  getById: async (id) => {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    return result.rows[0];
  },

  create: async (product) => {
    const { name, description, price, cost, sku, category, stock_quantity, color, hsn_code } = product;
    const result = await pool.query(
      'INSERT INTO products (name, description, price, cost, sku, category, stock_quantity, color, hsn_code) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [name, description, price, cost, sku, category, stock_quantity, color, hsn_code]
    );
    return result.rows[0];
  },

  update: async (id, product) => {
    const { name, description, price, cost, sku, category, stock_quantity, color, hsn_code } = product;
    const result = await pool.query(
      'UPDATE products SET name = $1, description = $2, price = $3, cost = $4, sku = $5, category = $6, stock_quantity = $7, color = $8, hsn_code = $9, updated_at = CURRENT_TIMESTAMP WHERE id = $10 RETURNING *',
      [name, description, price, cost, sku, category, stock_quantity, color, hsn_code, id]
    );
    return result.rows[0];
  },

  delete: async (id) => {
    await pool.query('DELETE FROM products WHERE id = $1', [id]);
  },

  getBySku: async (sku) => {
    const result = await pool.query('SELECT * FROM products WHERE sku = $1', [sku]);
    return result.rows[0];
  },
};

module.exports = Product;
