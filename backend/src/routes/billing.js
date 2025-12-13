const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const PDFDocument = require('pdfkit');

// Get billing summary (must come before /:id to avoid matching as ID)
router.get('/summary', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_invoices,
        SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as total_paid,
        SUM(CASE WHEN status = 'unpaid' THEN amount ELSE 0 END) as total_unpaid,
        SUM(amount) as total_amount,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_count,
        COUNT(CASE WHEN status = 'unpaid' THEN 1 END) as unpaid_count
      FROM billing
    `);
    res.json(result.rows[0] || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get billing details (must come before /:id to avoid matching as ID)
router.get('/details/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT 
        b.id,
        b.order_id,
        b.customer_id,
        b.invoice_number,
        b.amount,
        b.status,
        b.payment_method,
        b.created_at,
        b.updated_at,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone
      FROM billing b
      LEFT JOIN customers c ON b.customer_id = c.id
      WHERE b.id = $1::integer`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Billing record not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download PDF (must come before /:id to avoid matching as ID)
router.get('/download/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Generating PDF for billing ID:', id);

    // Get billing details with order or sale items
    const result = await pool.query(
      `SELECT 
        b.id,
        b.invoice_number,
        b.amount,
        b.status,
        b.payment_method,
        b.created_at,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        COALESCE(o.id::varchar, b.sale_id) as transaction_id,
        json_agg(json_build_object(
          'product_name', COALESCE(p.name, p2.name),
          'quantity', COALESCE(oi.quantity, si.quantity),
          'unit_price', COALESCE(oi.unit_price, si.unit_price),
          'hsn_code', COALESCE(p.hsn_code, p2.hsn_code)
        )) FILTER (WHERE COALESCE(p.name, p2.name) IS NOT NULL) as items
      FROM billing b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN orders o ON b.order_id = o.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN sale_items si ON b.sale_id = si.sale_id
      LEFT JOIN products p2 ON si.product_id = p2.id
      WHERE b.id = $1::integer
      GROUP BY b.id, b.invoice_number, b.amount, b.status, b.payment_method, b.created_at, c.name, c.email, c.phone, o.id, b.sale_id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Billing record not found' });
    }

    const billing = result.rows[0];
    
    // GST Rate (18% - adjust as needed)
    const GST_RATE = 0.18;
    const totalAmount = parseFloat(billing.amount);
    const subtotal = totalAmount / (1 + GST_RATE);
    const gstAmount = totalAmount - subtotal;

    // Create PDF document
    const doc = new PDFDocument({ margin: 40 });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${billing.invoice_number}.pdf"`);
    
    // Pipe PDF to response
    doc.pipe(res);

    // Header - Company Name and Logo Area
    doc.fontSize(24).font('Helvetica-Bold').text('SHINE SHOE', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('Premium Footwear Solutions', { align: 'center' });
    doc.moveDown(0.5);
    
    // Horizontal line
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);
    
    // Invoice title and info in two columns
    doc.fontSize(16).font('Helvetica-Bold').text('INVOICE', 40, doc.y);
    doc.fontSize(10).font('Helvetica');
    doc.text(`Invoice #: ${billing.invoice_number}`, 350, 100);
    doc.text(`Date: ${new Date(billing.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, 350, 120);
    doc.moveDown(2);
    
    // Bill To Section
    doc.fontSize(11).font('Helvetica-Bold').text('BILL TO:', 40, doc.y);
    doc.fontSize(10).font('Helvetica');
    doc.text(billing.customer_name || 'N/A', 40, doc.y);
    if (billing.customer_email) {
      doc.text(`Email: ${billing.customer_email}`, 40, doc.y);
    }
    if (billing.customer_phone) {
      doc.text(`Phone: ${billing.customer_phone}`, 40, doc.y);
    }
    
    doc.moveDown(1.5);
    
    // Items Table (if available)
    if (billing.items && billing.items.length > 0) {
      const itemStartY = doc.y;
      const colWidths = { item: 180, hsn: 60, qty: 60, price: 70, amount: 90 };
      const colX = { item: 40, hsn: 220, qty: 280, price: 340, amount: 410 };
      
      doc.rect(colX.item - 5, itemStartY - 5, 525, 20).fill('#f0f0f0');
      doc.fillColor('black');
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('Item Description', colX.item, itemStartY);
      doc.text('HSN', colX.hsn, itemStartY);
      doc.text('Qty', colX.qty, itemStartY);
      doc.text('Unit Price', colX.price, itemStartY);
      doc.text('Amount', colX.amount, itemStartY);
      
      doc.font('Helvetica');
      doc.moveTo(40, doc.y + 5).lineTo(540, doc.y + 5).stroke();
      doc.moveDown(0.5);
      
      billing.items.forEach((item) => {
        if (item.product_name) {
          const amount = item.quantity * item.unit_price;
          doc.fontSize(9);
          doc.text(item.product_name, colX.item, doc.y, { width: colWidths.item - 10 });
          doc.text(item.hsn_code || 'N/A', colX.hsn, doc.y - doc.heightOfString(item.product_name));
          doc.text(item.quantity.toString(), colX.qty, doc.y - doc.heightOfString(item.product_name));
          doc.text(`₹${parseFloat(item.unit_price).toFixed(2)}`, colX.price, doc.y - doc.heightOfString(item.product_name));
          doc.text(`₹${amount.toFixed(2)}`, colX.amount, doc.y - doc.heightOfString(item.product_name));
          doc.moveDown(0.8);
        }
      });
      
      doc.moveDown(0.5);
    }
    
    // Summary section
    doc.moveTo(350, doc.y).lineTo(540, doc.y).stroke();
    doc.moveDown(0.5);
    
    const summaryX = 350;
    const summaryLabelX = 350;
    const summaryValueX = 450;
    
    doc.fontSize(10).font('Helvetica');
    doc.text('Subtotal:', summaryLabelX, doc.y, { width: 100 });
    doc.text(`₹${subtotal.toFixed(2)}`, summaryValueX, doc.y - 10, { align: 'right' });
    doc.moveDown(0.5);
    
    doc.text('GST (18%):', summaryLabelX, doc.y, { width: 100 });
    doc.text(`₹${gstAmount.toFixed(2)}`, summaryValueX, doc.y - 10, { align: 'right' });
    doc.moveDown(0.5);
    
    doc.moveTo(350, doc.y).lineTo(540, doc.y).stroke();
    
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Total Amount:', summaryLabelX, doc.y + 5, { width: 100 });
    doc.text(`₹${totalAmount.toFixed(2)}`, summaryValueX, doc.y + 5, { align: 'right' });
    
    doc.moveDown(1.5);
    doc.font('Helvetica');
    doc.fontSize(10);
    doc.text(`Payment Method: ${billing.payment_method ? billing.payment_method.toUpperCase() : 'N/A'}`, 40, doc.y);
    doc.text(`Status: ${billing.status.toUpperCase()}`, 40, doc.y);
    
    // Footer
    doc.moveDown(2);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);
    doc.fontSize(9).text('Thank you for your business! GST included in the total amount.', 40, doc.y, { align: 'center' });

    // End document
    doc.end();
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get billing by customer ID (must come before /:id to avoid matching as ID)
router.get('/customer/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;
    const result = await pool.query(
      `SELECT 
        b.id,
        b.order_id,
        b.customer_id,
        b.invoice_number,
        b.amount,
        b.status,
        b.payment_method,
        b.created_at,
        b.updated_at,
        c.name as customer_name
      FROM billing b
      LEFT JOIN customers c ON b.customer_id = c.id
      WHERE b.customer_id = $1::integer
      ORDER BY b.created_at DESC`,
      [customerId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all billing records
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        b.id,
        b.order_id,
        b.sale_id,
        b.customer_id,
        b.invoice_number,
        b.amount,
        b.status,
        b.payment_method,
        b.created_at,
        b.updated_at,
        c.name AS customer_name,
        string_agg(DISTINCT p.category, ', ') AS category,
        string_agg(DISTINCT p.name, ', ') AS product_name
      FROM billing b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN order_items oi ON oi.order_id = b.order_id
      LEFT JOIN sale_items si ON si.sale_id = b.sale_id
      LEFT JOIN products p ON (p.id = oi.product_id OR p.id = si.product_id)
      GROUP BY 
        b.id,
        b.order_id,
        b.sale_id,
        b.customer_id,
        b.invoice_number,
        b.amount,
        b.status,
        b.payment_method,
        b.created_at,
        b.updated_at,
        c.name
      ORDER BY b.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get billing by ID (generic route - must come last)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT 
        b.id,
        b.order_id,
        b.sale_id,
        b.customer_id,
        b.invoice_number,
        b.amount,
        b.status,
        b.payment_method,
        b.created_at,
        b.updated_at,
        c.name as customer_name
      FROM billing b
      LEFT JOIN customers c ON b.customer_id = c.id
      WHERE b.id = $1::integer`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Billing record not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Create billing record
router.post('/', async (req, res) => {
  try {
    const { order_id, customer_id, invoice_number, amount, status, payment_method } = req.body;

    if (!invoice_number || !amount) {
      return res.status(400).json({ error: 'invoice_number and amount are required' });
    }

    const result = await pool.query(
      `INSERT INTO billing (order_id, customer_id, invoice_number, amount, status, payment_method, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING *`,
      [order_id || null, customer_id || null, invoice_number, amount, status || 'unpaid', payment_method || 'cash']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update billing record
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_method, amount } = req.body;

    let query = `UPDATE billing SET updated_at = NOW()`;
    let params = [];
    let paramCount = 1;

    if (status !== undefined) {
      query += `, status = $${paramCount++}`;
      params.push(status);
    }

    if (payment_method !== undefined) {
      query += `, payment_method = $${paramCount++}`;
      params.push(payment_method);
    }

    if (amount !== undefined) {
      query += `, amount = $${paramCount++}`;
      params.push(amount);
    }

    query += ` WHERE id = $${paramCount}`;
    params.push(id);

    query += ` RETURNING *`;

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Billing record not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete billing record
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM billing WHERE id = $1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Billing record not found' });
    }

    res.json({ message: 'Billing record deleted successfully', billing: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
