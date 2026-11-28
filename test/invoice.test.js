var test = require('node:test');
var assert = require('node:assert');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, name, price, qty, hsn, gstRate) {
  return { id: id, name: name, price: price, qty: qty, hsn: hsn, gstRate: gstRate };
}

test('CURRENT BEHAVIOUR: #1001 invoice uses explicit 5% and 12% GST rates without a coupon', function () {
  var items = [
    item(1, '5% item', 1000, 1, '1006', 5),
    item(6, '12% item', 500, 1, '0405', 12)
  ];
  var invoiceFigures = invoice.computeInvoiceFigures({ id: 1001, items: items, coupon: '' });
  var checkoutFigures = pricing.computeTotals(items, '');

  assert.deepStrictEqual(invoiceFigures, {
    subtotal: 1500,
    discount: 0,
    tax: 110,
    cgst: 55,
    sgst: 55,
    total: 1610,
    rows: [
      { name: '5% item', sku: '-', hsn: '1006', qty: 1, price: 1000, gstPercent: 5, line: 1000, lineTax: 50 },
      { name: '12% item', sku: '-', hsn: '0405', qty: 1, price: 500, gstPercent: 12, line: 500, lineTax: 60 }
    ]
  });
  assert.strictEqual(checkoutFigures.total, 1610);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice matches checkout post-discount tax', function () {
  var items = [
    item(1, 'Rice', 640, 1, '1006', 5),
    item(4, 'Sunflower oil', 190, 2, '1512', 5)
  ];
  var invoiceFigures = invoice.computeInvoiceFigures({ id: 1002, items: items, coupon: 'SAVE10' });
  var checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepStrictEqual(invoiceFigures, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Sunflower oil', sku: '-', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
  assert.strictEqual(checkoutFigures.discount, 102);
  assert.strictEqual(checkoutFigures.tax, 45.9);
  assert.strictEqual(checkoutFigures.total, invoiceFigures.total);
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice honors the checkout ₹150 discount cap', function () {
  var items = [item(5, 'Groundnut oil', 1120, 2, '1508', 5)];
  var invoiceFigures = invoice.computeInvoiceFigures({ id: 1004, items: items, coupon: 'SAVE10' });
  var checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepStrictEqual(invoiceFigures, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut oil', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.strictEqual(checkoutFigures.discount, 150);
  assert.strictEqual(checkoutFigures.tax, 104.5);
  assert.strictEqual(checkoutFigures.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008 all-18% items without a coupon match checkout totals', function () {
  var items = [
    item(8, 'Tea', 140, 1, '0902', 18),
    item(12, 'Kokum sherbet', 180, 2, '2106', 18)
  ];
  var invoiceFigures = invoice.computeInvoiceFigures({ id: 1008, items: items, coupon: '' });
  var checkoutFigures = pricing.computeTotals(items, '');

  assert.deepStrictEqual(invoiceFigures, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Kokum sherbet', sku: '-', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.strictEqual(checkoutFigures.total, invoiceFigures.total);
  assert.strictEqual(checkoutFigures.tax, invoiceFigures.tax);
});

test('invoice matches checkout HSN GST and capped SAVE10 totals for #1004 data', function () {
  var items = [
    { id: 5, name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508' }
  ];
  var invoiceFigures = invoice.computeInvoiceFigures({ id: 1004, items: items, coupon: 'SAVE10' });
  var checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepStrictEqual(invoiceFigures, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut oil', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.deepStrictEqual(invoiceFigures, {
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total,
    rows: invoiceFigures.rows
  });
});
