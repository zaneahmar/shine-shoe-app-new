import React, { useState } from 'react';
import '../styles/Billing.css';

const Billing = () => {
  const [dateFilter, setDateFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Sample Data (You can replace with API data)
  const invoices = [
    {
      id: "INV-1001",
      customer: "Rahul Sharma",
      date: "2025-01-10",
      paymentMethod: "Cash",
      status: "Completed",
      items: [
        { item: "Nike Shoes", qty: 2, price: 1500 },
        { item: "Puma Sandal", qty: 1, price: 800 }
      ],
      notes: "Thank you for your purchase"
    },
    {
      id: "INV-1002",
      customer: "Aman Verma",
      date: "2025-01-12",
      paymentMethod: "UPI",
      status: "Pending",
      items: [
        { item: "Bata Slippers", qty: 3, price: 400 }
      ],
      notes: "Payment pending"
    }
  ];

  const calculateTotal = (items) => {
    return items.reduce((sum, item) => sum + item.qty * item.price, 0);
  };

  const filteredInvoices = invoices.filter((invoice) => {
    return (
      (paymentFilter === "all" || invoice.paymentMethod === paymentFilter) &&
      (searchText === "" || invoice.customer.toLowerCase().includes(searchText.toLowerCase()))
    );
  });

  return (
    <div className="billing">
      <h1>Billing</h1>

      {/* FILTERS */}
      <div className="billing-filters">
        <div className="filter-group">
          <label>Date</label>
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="today">Today</option>
            <option value="thisWeek">This Week</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Payment Method</label>
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Search Customer</label>
          <input
            type="text"
            placeholder="Enter customer name"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
      </div>

      {/* SUMMARY */}
      <div className="billing-summary">
        <div className="summary-card revenue">
          <h3>Total Revenue</h3>
          <div className="amount">₹ {filteredInvoices.reduce((sum, inv) => sum + calculateTotal(inv.items), 0)}</div>
        </div>

        <div className="summary-card cost">
          <h3>Total Cost</h3>
          <div className="amount">₹ 0</div>
        </div>

        <div className="summary-card profit">
          <h3>Total Profit</h3>
          <div className="amount">₹ {filteredInvoices.reduce((sum, inv) => sum + calculateTotal(inv.items), 0)}</div>
        </div>

        <div className="summary-card margin">
          <h3>Profit Margin</h3>
          <div className="amount">100%</div>
        </div>
      </div>

      {/* INVOICES TABLE */}
      <div className="invoices-list">
        <h2>Invoices</h2>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Payment</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>{invoice.id}</td>
                <td>{invoice.customer}</td>
                <td>{invoice.date}</td>
                <td>{invoice.paymentMethod}</td>
                <td>₹ {calculateTotal(invoice.items)}</td>
                <td>
                  <span className={`status ${invoice.status === "Completed" ? "completed" : "pending"}`}>
                    {invoice.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-action view" onClick={() => setSelectedInvoice(invoice)}>
                      View
                    </button>
                    <button className="btn-action download">
                      Download
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredInvoices.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  No invoices found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {selectedInvoice && (
        <div className="modal-overlay">
          <div className="modal-content invoice-modal">
            <div className="modal-header">
              <h2>Invoice - {selectedInvoice.id}</h2>
              <button className="close-btn" onClick={() => setSelectedInvoice(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="invoice-container">
                <div className="invoice-header">
                  <h1>Invoice</h1>
                  <p>{selectedInvoice.customer}</p>
                </div>

                <div className="invoice-details-row">
                  <div className="invoice-col">
                    <strong>Invoice ID</strong>
                    <p>{selectedInvoice.id}</p>
                  </div>

                  <div className="invoice-col">
                    <strong>Date</strong>
                    <p>{selectedInvoice.date}</p>
                  </div>

                  <div className="invoice-col">
                    <strong>Status</strong>
                    <p>
                      <span className={`status ${selectedInvoice.status === "Completed" ? "completed" : "pending"}`}>
                        {selectedInvoice.status}
                      </span>
                    </p>
                  </div>
                </div>

                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.items.map((item, index) => (
                      <tr key={index}>
                        <td>{item.item}</td>
                        <td>{item.qty}</td>
                        <td>₹ {item.price}</td>
                        <td>₹ {item.qty * item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="invoice-totals">
                  <div className="total-row grand-total">
                    <span>Total</span>
                    <span>₹ {calculateTotal(selectedInvoice.items)}</span>
                  </div>
                </div>

                <div className="invoice-notes">
                  <strong>Notes:</strong>
                  <p>{selectedInvoice.notes}</p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedInvoice(null)}>
                Close
              </button>
              <button className="btn btn-primary">
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Billing;
