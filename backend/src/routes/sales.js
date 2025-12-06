const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Get all sales with items
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        s.id,
        s.customer_id,
        s.total_amount,
        s.payment_method,
        s.notes,
        s.sale_date,
        s.created_at,
        c.name as customer_name,
        json_agg(json_build_object(
          'id', si.id,
          'product_id', si.product_id,
          'product_name', p.name,
          'quantity', si.quantity,
          'unit_price', si.unit_price
        )) as items
      FROM sales s 
      LEFT JOIN customers c ON s.customer_id = c.id
      LEFT JOIN sale_items si ON s.id = si.sale_id
      LEFT JOIN products p ON si.product_id = p.id
      GROUP BY s.id, s.customer_id, s.total_amount, s.payment_method, s.notes, s.sale_date, s.created_at, c.name
      ORDER BY s.sale_date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get sales by date range
router.get('/date-range', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const result = await pool.query(
      `SELECT 
        s.id,
        s.customer_id,
        s.total_amount,
        s.payment_method,
        s.notes,
        s.sale_date,
        s.created_at,
        json_agg(json_build_object(
          'product_id', si.product_id,
          'product_name', p.name,
          'quantity', si.quantity,
          'unit_price', si.unit_price
        )) as items
       FROM sales s 
       LEFT JOIN sale_items si ON s.id = si.sale_id
       LEFT JOIN products p ON si.product_id = p.id
       WHERE s.sale_date BETWEEN $1 AND $2 
       GROUP BY s.id, s.customer_id, s.total_amount, s.payment_method, s.notes, s.sale_date, s.created_at
       ORDER BY s.sale_date DESC`,
      [startDate, endDate]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get sales summary
router.get('/summary', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_sales,
        SUM(total_amount) as total_revenue,
        AVG(total_amount) as average_sale,
        MAX(total_amount) as highest_sale
      FROM sales
    `);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create sale (supports both single product and multiple items)
router.post('/', async (req, res) => {
  try {
    const { order_id, product_id, quantity, unit_price, total_amount, customerId, items, paymentMethod, notes, totalAmount } = req.body;
    
    // Use either totalAmount or total_amount from frontend
    const finalTotalAmount = totalAmount || total_amount;
    
    // Handle multiple items format (from frontend)
    if (items && Array.isArray(items) && items.length > 0) {
      const saleId = `sale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const saleItems = [];
      
      try {
        // Insert main sale record
        const saleResult = await pool.query(
          `INSERT INTO sales (id, customer_id, total_amount, payment_method, notes, sale_date) 
           VALUES ($1, $2, $3, $4, $5, NOW()) 
           RETURNING *`,
          [saleId, customerId || null, finalTotalAmount || 0, paymentMethod || 'cash', notes || '']
        );
        
        // Insert each sale item
        for (const item of items) {
          const itemResult = await pool.query(
            `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) 
             VALUES ($1, $2, $3, $4) 
             RETURNING *`,
            [saleId, item.productId, item.quantity, item.price]
          );
          saleItems.push(itemResult.rows[0]);
          
          // Update inventory stock
          await pool.query(
            `UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2`,
            [item.quantity, item.productId]
          );
        }
        
        // Auto-create billing record for the sale
        try {
          const invoiceNumber = `INV-${Date.now()}`;
          await pool.query(
            `INSERT INTO billing (order_id, customer_id, invoice_number, amount, status, payment_method) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             ON CONFLICT DO NOTHING`,
            [saleId, customerId || null, invoiceNumber, finalTotalAmount || 0, 'unpaid', paymentMethod || 'cash']
          );
        } catch (billingError) {
          console.error('Error creating billing record from sale:', billingError);
          // Don't throw - sale should still succeed even if billing fails
        }
        
        return res.status(201).json({
          id: saleId,
          customer_id: customerId || null,
          total_amount: finalTotalAmount,
          payment_method: paymentMethod || 'cash',
          notes: notes || '',
          items: saleItems,
          sale_date: new Date()
        });
      } catch (error) {
        throw error;
      }
    }
    
    // Handle single item format (legacy)
    if (!product_id || !quantity || !unit_price || !finalTotalAmount) {
      return res.status(400).json({ error: 'Missing required fields. Provide either single product or items array.' });
    }

    const result = await pool.query(
      `INSERT INTO sales (order_id, product_id, quantity, unit_price, total_amount) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [order_id, product_id, quantity, unit_price, finalTotalAmount]
    );
    
    // Auto-create billing record for single item sale
    try {
      const invoiceNumber = `INV-${Date.now()}`;
      await pool.query(
        `INSERT INTO billing (order_id, amount, status, payment_method) 
         VALUES ($1, $2, $3, $4) 
         ON CONFLICT DO NOTHING`,
        [order_id, finalTotalAmount, 'unpaid', 'cash']
      );
    } catch (billingError) {
      console.error('Error creating billing record from sale:', billingError);
      // Don't throw
    }
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete sale
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get the sale items to restore inventory
    const saleItemsResult = await pool.query(
      `SELECT product_id, quantity FROM sale_items WHERE sale_id = $1`,
      [id]
    );
    
    // Restore inventory for each item
    for (const item of saleItemsResult.rows) {
      await pool.query(
        `UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }
    
    // Delete sale items first
    await pool.query(
      `DELETE FROM sale_items WHERE sale_id = $1`,
      [id]
    );
    
    // Delete the sale
    const result = await pool.query(
      `DELETE FROM sales WHERE id = $1 RETURNING *`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    res.json({ message: 'Sale deleted successfully', sale: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
