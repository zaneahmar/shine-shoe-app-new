# GST Invoice PDF Implementation

## Overview
A professional invoice PDF generation system with GST (Goods and Services Tax) calculations has been successfully implemented for the Shine Shoe app.

## Features Implemented

### 1. **GST Calculation & Display**
- **GST Rate**: 18% (configurable)
- **Calculation Method**: 
  - Subtotal = Total Amount ÷ (1 + GST Rate)
  - GST Amount = Total Amount - Subtotal
- Displays both subtotal (before GST) and total (including GST) amounts

### 2. **Professional PDF Invoice Layout**

#### Header Section
- Company name: "SHINE SHOE"
- Tagline: "Premium Footwear Solutions"
- Horizontal separator line for visual appeal

#### Invoice Information
- Invoice Number/ID
- Invoice Date (formatted as DD Month YYYY)
- Bill To section with customer details:
  - Customer Name
  - Email
  - Phone

#### Items Table
- Product/Item Description
- Quantity
- Unit Price
- Amount (Qty × Unit Price)
- Professional formatting with alternating row colors

#### Summary Section
- Subtotal (Before GST)
- GST Amount (18%)
- **Total Amount (Including GST)** - highlighted as grand total
- Payment Method
- Status (for billing invoices)

#### Footer
- Professional closing message
- GST disclosure note

### 3. **Backend Implementation**

#### Sales Route (`/backend/src/routes/sales.js`)
**Endpoint**: `GET /api/sales/download/:id`

```javascript
const GST_RATE = 0.18;
const subtotal = parseFloat(sale.total_amount) / (1 + GST_RATE);
const gstAmount = sale.total_amount - subtotal;
```

**PDF Generation Features**:
- Fetches sales details with customer information
- Aggregates all sale items
- Calculates GST on the total amount
- Creates a formatted PDF document using pdfkit
- Includes all item details in a table format
- Displays both subtotal and GST breakdown

#### Billing Route (`/backend/src/routes/billing.js`)
**Endpoint**: `GET /api/billing/download/:id`

```javascript
const GST_RATE = 0.18;
const subtotal = parseFloat(billing.amount) / (1 + GST_RATE);
const gstAmount = billing.amount - subtotal;
```

**PDF Generation Features**:
- Fetches billing details with linked order items
- Calculates GST on the billing amount
- Creates formatted invoice PDF
- Includes order items if available
- Shows payment method and status

### 4. **Frontend Implementation**

#### Billing Page (`/src/pages/Billing.js`)

**New Utility Functions**:
```javascript
const calculateGST = (amount) => {
  const GST_RATE = 0.18;
  const subtotal = amount / (1 + GST_RATE);
  return amount - subtotal;
};

const calculateSubtotal = (amount) => {
  const GST_RATE = 0.18;
  return amount / (1 + GST_RATE);
};
```

**Invoice Modal Updates**:
- Displays subtotal (before GST)
- Shows GST amount (18%)
- Displays total including GST
- Three-row breakdown for clarity

## PDF Document Structure

```
┌─────────────────────────────────────────┐
│         SHINE SHOE                      │
│  Premium Footwear Solutions             │
├─────────────────────────────────────────┤
│  INVOICE                                │
│  Invoice #: INV-12345                   │
│  Date: 7 December 2025                  │
├─────────────────────────────────────────┤
│  BILL TO:                               │
│  John Doe                               │
│  Email: john@example.com                │
│  Phone: 9876543210                      │
├─────────────────────────────────────────┤
│  ITEMS TABLE                            │
│  ┌───────────┬─────┬────────┬─────────┐│
│  │ Item      │ Qty │ Price  │ Amount  ││
│  ├───────────┼─────┼────────┼─────────┤│
│  │ Shoe X    │ 2   │ ₹500   │ ₹1000   ││
│  │ Shoe Y    │ 1   │ ₹800   │ ₹800    ││
│  └───────────┴─────┴────────┴─────────┘│
│                                         │
│  Subtotal (Before GST):    ₹1530.51   │
│  GST (18%):                ₹275.49    │
│  ──────────────────────────────────── │
│  TOTAL AMOUNT:             ₹1800.00   │
│                                         │
│  Payment Method: CASH                   │
│  Status: PAID                           │
├─────────────────────────────────────────┤
│  Thank you for your business!           │
│  GST included in the total amount.      │
└─────────────────────────────────────────┘
```

## API Endpoints

### Sales Invoice Download
```
GET /api/sales/download/:id
```
- **Description**: Download invoice PDF for a sale
- **Parameters**: `id` (sale ID)
- **Returns**: PDF file attachment
- **GST Calculation**: Included at 18%

### Billing Invoice Download
```
GET /api/billing/download/:id
```
- **Description**: Download invoice PDF for billing
- **Parameters**: `id` (billing ID)
- **Returns**: PDF file attachment
- **GST Calculation**: Included at 18%

## Database Queries

### Sales Invoice Query
Fetches complete sale information including:
- Sale ID, customer details, amount
- Payment method, notes, date
- All associated items with product names, quantities, prices

### Billing Invoice Query
Fetches billing information including:
- Billing ID, invoice number, amount, status
- Customer details
- Associated order items (if any)

## Configuration

### GST Rate
**Current Setting**: 18%

To modify the GST rate, update the `GST_RATE` constant in:
1. `/backend/src/routes/sales.js` (line ~95)
2. `/backend/src/routes/billing.js` (line ~60)
3. `/src/pages/Billing.js` (calculateGST and calculateSubtotal functions)

```javascript
const GST_RATE = 0.18; // Change this value to adjust GST percentage
// Example: 0.05 for 5%, 0.12 for 12%, etc.
```

## Testing Instructions

1. **Start the backend server**:
   ```bash
   cd backend
   npm start
   ```

2. **Create a sale with multiple items**:
   - Navigate to the billing/sales page
   - Create a new sale with products
   - Total should include GST automatically

3. **Download Invoice PDF**:
   - Click "Download" button on any invoice
   - PDF will include:
     - All items with quantities and prices
     - Subtotal (before GST)
     - GST amount (18%)
     - Total amount (including GST)

4. **Verify in Modal**:
   - Click "View" to open invoice modal
   - Check that subtotal and GST are displayed correctly
   - Formula verification: Subtotal + GST = Total

## Technical Stack

- **Backend**: Node.js, Express
- **PDF Generation**: pdfkit
- **Database**: PostgreSQL
- **Frontend**: React
- **API Communication**: Fetch API

## Files Modified

1. `/backend/src/routes/sales.js` - Sales PDF invoice with GST
2. `/backend/src/routes/billing.js` - Billing PDF invoice with GST
3. `/src/pages/Billing.js` - Frontend GST display utilities

## Future Enhancements

- [ ] Configurable GST rate in database
- [ ] Multiple GST rates for different item categories
- [ ] Invoice number generation sequence
- [ ] HSN/SAC codes for items
- [ ] GSTIN number display in header
- [ ] Reverse charge mechanism (if applicable)
- [ ] E-invoice integration
- [ ] Multi-currency support
- [ ] Invoice email delivery
- [ ] Digital signature support

## Troubleshooting

**PDF not generating**:
- Ensure pdfkit is installed: `npm install pdfkit`
- Check that sales/billing ID exists in database
- Verify server logs for errors

**GST calculation incorrect**:
- Verify GST_RATE is set to 0.18 (18%)
- Check that total_amount includes GST
- Formula: Subtotal = Total ÷ 1.18, GST = Total - Subtotal

**Missing customer details in PDF**:
- Ensure customer is linked to sale/billing record
- Check database relationships are correct
- Verify LEFT JOIN queries fetch customer data

## Support

For issues or feature requests related to GST invoices, please refer to the implementation code or contact the development team.
