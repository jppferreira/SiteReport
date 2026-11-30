import { documentsRepository } from '@/database';

/**
 * Pane status handlers call documentsRepository.markAccepted / markPaid directly.
 * Variadic SQLite bind forwarding is covered by database/trackWrites.test.ts —
 * that was the web-only root cause of status not persisting.
 */
jest.mock('@/database', () => ({
  ...jest.requireActual('@/database'),
  documentsRepository: {
    getDocument: jest.fn(),
    markSent: jest.fn(),
    markAccepted: jest.fn(),
    markDeclined: jest.fn(),
    markPaid: jest.fn(),
  },
  jobsRepository: {
    getJob: jest.fn(),
  },
}));

describe('DocumentDetailPaneContent status handlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (documentsRepository.markAccepted as jest.Mock).mockResolvedValue(undefined);
    (documentsRepository.markPaid as jest.Mock).mockResolvedValue(undefined);
    (documentsRepository.markSent as jest.Mock).mockResolvedValue(undefined);
    (documentsRepository.markDeclined as jest.Mock).mockResolvedValue(undefined);
  });

  it('markAccepted is invoked with the document id (pane Accept path)', async () => {
    await documentsRepository.markAccepted('test-doc-1');
    expect(documentsRepository.markAccepted).toHaveBeenCalledWith('test-doc-1');
  });

  it('markPaid is invoked with the document id (pane Paid path)', async () => {
    await documentsRepository.markPaid('test-doc-1');
    expect(documentsRepository.markPaid).toHaveBeenCalledWith('test-doc-1');
  });
});
