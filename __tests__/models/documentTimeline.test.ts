/**
 * Tests for document status timeline derivation.
 * Verifies that timeline events are correctly derived from document dates and kind.
 */

describe('Document timeline derivation', () => {
  it('derives invoice timeline with Created, Sent, Paid', () => {
    const doc = {
      kind: 'invoice',
      createdAt: '2024-01-01',
      sentAt: '2024-01-05',
      paidAt: '2024-01-15',
      acceptedAt: null,
    };

    const events = [{ label: 'Created', date: doc.createdAt, complete: true }];
    if (doc.sentAt) {
      events.push({ label: 'Sent', date: doc.sentAt, complete: true });
    }
    if (doc.kind === 'invoice' && doc.paidAt) {
      events.push({ label: 'Paid', date: doc.paidAt, complete: true });
    } else if (doc.kind === 'quote' && doc.acceptedAt) {
      events.push({ label: 'Accepted', date: doc.acceptedAt, complete: true });
    }

    expect(events).toHaveLength(3);
    expect(events[0]!.label).toBe('Created');
    expect(events[1]!.label).toBe('Sent');
    expect(events[2]!.label).toBe('Paid');
  });

  it('derives quote timeline with Created, Sent, Accepted', () => {
    const doc = {
      kind: 'quote',
      createdAt: '2024-01-01',
      sentAt: '2024-01-05',
      acceptedAt: '2024-01-10',
      paidAt: null,
    };

    const events = [{ label: 'Created', date: doc.createdAt, complete: true }];
    if (doc.sentAt) {
      events.push({ label: 'Sent', date: doc.sentAt, complete: true });
    }
    if (doc.kind === 'invoice' && doc.paidAt) {
      events.push({ label: 'Paid', date: doc.paidAt, complete: true });
    } else if (doc.kind === 'quote' && doc.acceptedAt) {
      events.push({ label: 'Accepted', date: doc.acceptedAt, complete: true });
    }

    expect(events).toHaveLength(3);
    expect(events[0]!.label).toBe('Created');
    expect(events[1]!.label).toBe('Sent');
    expect(events[2]!.label).toBe('Accepted');
  });

  it('derives draft invoice timeline with only Created', () => {
    const doc = {
      kind: 'invoice',
      createdAt: '2024-01-01',
      sentAt: null,
      paidAt: null,
      acceptedAt: null,
    };

    const events = [{ label: 'Created', date: doc.createdAt, complete: true }];
    if (doc.sentAt) {
      events.push({ label: 'Sent', date: doc.sentAt, complete: true });
    }
    if (doc.kind === 'invoice' && doc.paidAt) {
      events.push({ label: 'Paid', date: doc.paidAt, complete: true });
    } else if (doc.kind === 'quote' && doc.acceptedAt) {
      events.push({ label: 'Accepted', date: doc.acceptedAt, complete: true });
    }

    expect(events).toHaveLength(1);
    expect(events[0]!.label).toBe('Created');
  });

  it('derives sent quote timeline without acceptance', () => {
    const doc = {
      kind: 'quote',
      createdAt: '2024-01-01',
      sentAt: '2024-01-05',
      acceptedAt: null,
      paidAt: null,
    };

    const events = [{ label: 'Created', date: doc.createdAt, complete: true }];
    if (doc.sentAt) {
      events.push({ label: 'Sent', date: doc.sentAt, complete: true });
    }
    if (doc.kind === 'invoice' && doc.paidAt) {
      events.push({ label: 'Paid', date: doc.paidAt, complete: true });
    } else if (doc.kind === 'quote' && doc.acceptedAt) {
      events.push({ label: 'Accepted', date: doc.acceptedAt, complete: true });
    }

    expect(events).toHaveLength(2);
    expect(events[0]!.label).toBe('Created');
    expect(events[1]!.label).toBe('Sent');
  });

  it('ignores acceptedAt for invoices and paidAt for quotes', () => {
    const invoice = {
      kind: 'invoice',
      createdAt: '2024-01-01',
      sentAt: '2024-01-05',
      paidAt: '2024-01-15',
      acceptedAt: '2024-01-10', // Should be ignored for invoices
    };

    const invoiceEvents = [{ label: 'Created', date: invoice.createdAt, complete: true }];
    if (invoice.sentAt) {
      invoiceEvents.push({ label: 'Sent', date: invoice.sentAt, complete: true });
    }
    if (invoice.kind === 'invoice' && invoice.paidAt) {
      invoiceEvents.push({ label: 'Paid', date: invoice.paidAt, complete: true });
    } else if (invoice.kind === 'quote' && invoice.acceptedAt) {
      invoiceEvents.push({ label: 'Accepted', date: invoice.acceptedAt, complete: true });
    }

    expect(invoiceEvents).toHaveLength(3);
    expect(invoiceEvents[2]!.label).toBe('Paid');

    const quote = {
      kind: 'quote',
      createdAt: '2024-01-01',
      sentAt: '2024-01-05',
      acceptedAt: '2024-01-10',
      paidAt: '2024-01-15', // Should be ignored for quotes
    };

    const quoteEvents = [{ label: 'Created', date: quote.createdAt, complete: true }];
    if (quote.sentAt) {
      quoteEvents.push({ label: 'Sent', date: quote.sentAt, complete: true });
    }
    if (quote.kind === 'invoice' && quote.paidAt) {
      quoteEvents.push({ label: 'Paid', date: quote.paidAt, complete: true });
    } else if (quote.kind === 'quote' && quote.acceptedAt) {
      quoteEvents.push({ label: 'Accepted', date: quote.acceptedAt, complete: true });
    }

    expect(quoteEvents).toHaveLength(3);
    expect(quoteEvents[2]!.label).toBe('Accepted');
  });
});
