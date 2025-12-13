# HSN Code Implementation for Footwear Products

## Overview
HSN (Harmonized System of Nomenclature) codes have been integrated into the product management system and invoice generation for Indian GST compliance.

## What Was Added

### 1. Database Schema Update
- Added `hsn_code` column to the `products` table
- Column type: `VARCHAR(20)`
- Optional field (can be NULL)

```sql
ALTER TABLE products ADD COLUMN hsn_code VARCHAR(20);
```

### 2. Product Model Updates
- Updated `create()` function to accept and store HSN codes
- Updated `update()` function to accept and update HSN codes
- HSN codes are now part of the product CRUD operations

### 3. Sales Invoice (PDF)
**Endpoint**: `GET /api/sales/download/:id`

**Changes**:
- Database query now includes `p.hsn_code`
- PDF table layout updated to include HSN column
- Table columns: Item Description | HSN | Qty | Unit Price | Amount
- Each item displays its HSN code in the invoice

### 4. Billing Invoice (PDF)
**Endpoint**: `GET /api/billing/download/:id`

**Changes**:
- Database query now includes `p.hsn_code`
- PDF table layout updated to include HSN column
- Same table format as sales invoice
- Displays HSN code for each item

## HSN Codes for Footwear Products

### Common HSN Codes for Shoes/Footwear:

| Product Type | HSN Code | Description |
|---|---|---|
| **Sports Shoes** | 6404.11 | Sports footwear with upper of rubber or plastics |
| **Athletic Shoes** | 6404.11 | Running, training, and athletic footwear |
| **Casual Shoes** | 6404.19 | Other footwear with upper of rubber/plastics |
| **Formal Shoes** | 6403.20 | Leather footwear (formal) |
| **Sandals** | 6405.10 | Sandals with upper of textile material |
| **Slippers** | 6405.20 | Slippers and other indoor footwear |
| **Leather Shoes** | 6403.99 | Other leather footwear |
| **Canvas Shoes** | 6404.19 | Shoes with textile upper |
| **Work Boots** | 6403.20 | Work footwear |
| **Children's Shoes** | 6404.11 | Children's sports/casual shoes |

## Usage

### Adding Product with HSN Code

**Frontend/API Request**:
```json
{
  "name": "Nike Air Max",
  "description": "Sports Running Shoes",
  "price": 5000,
  "cost": 3000,
  "sku": "NIKE-AIR-MAX-001",
  "category": "Sports",
  "hsn_code": "6404.11",
  "stock_quantity": 50
}
```

**Backend Response**:
```json
{
  "id": 1,
  "name": "Nike Air Max",
  "price": 5000,
  "cost": 3000,
  "sku": "NIKE-AIR-MAX-001",
  "category": "Sports",
  "hsn_code": "6404.11",
  "stock_quantity": 50,
  "created_at": "2025-12-07T...",
  "updated_at": "2025-12-07T..."
}
```

### Updating Product HSN Code

**PUT Request**:
```
PUT /api/products/:id
Content-Type: application/json

{
  "hsn_code": "6404.19"
}
```

## Invoice Display

### Sales Invoice PDF
```
─────────────────────────────────────────────
Item Description      | HSN    | Qty | Price | Amount
─────────────────────────────────────────────
Nike Air Max          | 6404.11│  2  │ ₹5000 │ ₹10000
Adidas Ultraboost     | 6404.11│  1  │ ₹6000 │ ₹6000
────────────────────────────────────────────

Subtotal: ₹13,559.32
GST (18%): ₹2,440.68
TOTAL: ₹16,000.00
```

## Files Modified

| File | Changes |
|------|---------|
| `/backend/src/config/initDb.js` | Added `hsn_code` column to products table |
| `/backend/src/models/Product.js` | Updated create() and update() functions |
| `/backend/src/routes/sales.js` | Added HSN to query and PDF table |
| `/backend/src/routes/billing.js` | Added HSN to query and PDF table |

## Database Migration

If using existing database, run this query to add HSN column:

```sql
ALTER TABLE products ADD COLUMN hsn_code VARCHAR(20);
```

Or update existing products with HSN codes:

```sql
UPDATE products 
SET hsn_code = '6404.11' 
WHERE category = 'Sports' AND hsn_code IS NULL;

UPDATE products 
SET hsn_code = '6403.20' 
WHERE category = 'Formal' AND hsn_code IS NULL;
```

## API Endpoints

### Products
- `GET /api/products` - Get all products (includes hsn_code)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product with HSN
- `PUT /api/products/:id` - Update product including HSN
- `DELETE /api/products/:id` - Delete product

### Sales Invoice
- `GET /api/sales/download/:id` - Download PDF with HSN codes

### Billing Invoice
- `GET /api/billing/download/:id` - Download PDF with HSN codes

## PDF Invoice Format

**Column Layout**:
```
Item Description | HSN | Qty | Unit Price | Amount
(180px)        | (60) | (60)| (70)       | (90)
```

**Font Sizes**:
- Header: 9pt Helvetica Bold
- Items: 9pt Helvetica
- N/A shown if HSN code not available

## Compliance Notes

### GST HSN Code Requirements
- HSN codes are required for GST compliance in India
- Used to determine applicable tax rates
- Different HSN codes may have different GST rates
- Current implementation uses uniform 18% GST regardless of HSN

### Tax Rate by HSN (Optional Future Enhancement)
```javascript
// Example mapping (not currently implemented)
const hsnTaxMap = {
  '6404.11': 0.18,  // 18% GST
  '6403.20': 0.12,  // 12% GST
  '6405.10': 0.05   // 5% GST
};
```

## Testing

1. **Add Product with HSN**:
   ```bash
   POST /api/products
   {
     "name": "Test Shoe",
     "price": 1000,
     "sku": "TEST-001",
     "hsn_code": "6404.11"
   }
   ```

2. **Download Invoice**:
   - Create a sale with the HSN-enabled product
   - Click Download PDF
   - Verify HSN code appears in the table

3. **Update HSN Code**:
   ```bash
   PUT /api/products/1
   { "hsn_code": "6405.20" }
   ```

## Future Enhancements

- [ ] Variable GST rates based on HSN code
- [ ] HSN code validation
- [ ] Automatic HSN code suggestion for products
- [ ] SAC (Service Accounting Code) for services
- [ ] GST rate lookup from master data
- [ ] HSN code history/audit trail
- [ ] Bulk HSN code import from CSV
- [ ] E-invoice HSN compliance check

## Support References

**HST Code Resources**:
- Official HSN Code List: https://www.cbic.gov.in/
- GST Portal: https://www.gst.gov.in/
- HSN Code Database: Indian GST Council

**Common Footwear HSN Codes**:
- 6403: Footwear with leather upper
- 6404: Footwear with rubber/plastic upper
- 6405: Footwear with other materials upper

---

**Implementation Date**: 7 December 2025
**Status**: ✅ Complete
**Database Migration**: Required for existing databases
