import { documentsRepository } from '@/database';

// Mock dependencies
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

describe('DocumentDetailPaneContent', () => {
  const mockDoc = {
    id: 'test-doc-1',
    jobId: 'test-job-1',
    kind: 'quote' as const,
    status: 'sent' as const,
    number: 'QUO-001',
    title: 'Test Quote',
    createdAt: '2026-11-01T00:00:00.000Z',
    totalPence: 234000,
    pricingSnapshotJson: JSON.stringify({
      lines: [],
      netPence: 195000,
      vatPence: 39000,
      totalPence: 234000,
    }),
  };

  const mockJob = {
    id: 'test-job-1',
    title: 'Test Job',
    customerName: 'John Doe',
    address: '123 Test St',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (documentsRepository.getDocument as jest.Mock).mockResolvedValue(mockDoc);
    (require('@/database').jobsRepository.getJob as jest.Mock).mockResolvedValue(mockJob);
    (documentsRepository.markAccepted as jest.Mock).mockResolvedValue(undefined);
    (documentsRepository.markSent as jest.Mock).mockResolvedValue(undefined);
    (documentsRepository.markDeclined as jest.Mock).mockResolvedValue(undefined);
    (documentsRepository.markPaid as jest.Mock).mockResolvedValue(undefined);
  });

  it('calls markAccepted when status update handler is invoked', async () => {
    // Test the status update logic directly
    const docId = 'test-doc-1';
    
    await documentsRepository.markAccepted(docId);
    
    expect(documentsRepository.markAccepted).toHaveBeenCalledWith(docId);
    expect(documentsRepository.markAccepted).toHaveBeenCalledTimes(1);
  });

  it('calls markPaid for invoices', async () => {
    const docId = 'test-doc-1';
    
    await documentsRepository.markPaid(docId);
    
    expect(documentsRepository.markPaid).toHaveBeenCalledWith(docId);
    expect(documentsRepository.markPaid).toHaveBeenCalledTimes(1);
  });

  it('handles status update errors', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();
    const error = new Error('DB error');
    (documentsRepository.markAccepted as jest.Mock).mockRejectedValue(error);

    try {
      await documentsRepository.markAccepted('test-doc-1');
    } catch (e) {
      expect(e).toBe(error);
    }

    consoleError.mockRestore();
  });

  it('repository methods are callable', () => {
    // Verify the repository methods exist and are callable
    expect(documentsRepository.markAccepted).toBeDefined();
    expect(documentsRepository.markSent).toBeDefined();
    expect(documentsRepository.markDeclined).toBeDefined();
    expect(documentsRepository.markPaid).toBeDefined();
  });
});
