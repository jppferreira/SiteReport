import { render } from '@testing-library/react-native';
import React from 'react';

import { Job } from '@/models';

import { JobCard } from './JobCard';

describe('JobCard', () => {
  const mockJob: Job = {
    id: 'test-job-id',
    title: 'Kitchen Refit',
    customerName: 'John Smith',
    address: '123 Main St',
    jobDate: '2024-01-15',
    referenceNumber: 'REF-001',
    description: 'Test job description',
    status: 'active',
    createdAt: new Date('2024-01-01').toISOString(),
    updatedAt: new Date('2024-01-15').toISOString(),
  };

  const mockOnPress = jest.fn();

  it('builds accessibility label without leading comma when customerName is empty', () => {
    const jobWithoutCustomer: Job = {
      ...mockJob,
      customerName: '',
    };

    const { getByLabelText } = render(
      <JobCard
        job={jobWithoutCustomer}
        thumbnailUri={null}
        documentSummary={null}
        statusKind={null}
        onPress={mockOnPress}
      />
    );

    const card = getByLabelText(/Kitchen Refit/);
    expect(card.props.accessibilityLabel).not.toMatch(/^,/);
    expect(card.props.accessibilityLabel).not.toContain(', , ');
  });

  it('builds accessibility label without leading comma when both customerName and address are empty', () => {
    const jobWithoutDetails: Job = {
      ...mockJob,
      customerName: '',
      address: '',
    };

    const { getByLabelText } = render(
      <JobCard
        job={jobWithoutDetails}
        thumbnailUri={null}
        documentSummary={null}
        statusKind={null}
        onPress={mockOnPress}
      />
    );

    const card = getByLabelText(/Kitchen Refit/);
    expect(card.props.accessibilityLabel).toBe('Kitchen Refit, 15 Jan 2024');
    expect(card.props.accessibilityLabel).not.toMatch(/^,/);
  });

  it('includes all non-empty fields in accessibility label', () => {
    const { getByLabelText } = render(
      <JobCard
        job={mockJob}
        thumbnailUri={null}
        documentSummary={null}
        statusKind={null}
        onPress={mockOnPress}
      />
    );

    const card = getByLabelText(/Kitchen Refit/);
    expect(card.props.accessibilityLabel).toContain('Kitchen Refit');
    expect(card.props.accessibilityLabel).toContain('John Smith');
    expect(card.props.accessibilityLabel).toContain('123 Main St');
    expect(card.props.accessibilityLabel).toContain('15 Jan 2024');
  });

  it('includes status in accessibility label when provided', () => {
    const mockDocSummary = {
      quote: {
        id: 'quote-1',
        status: 'sent',
        totalPence: 10000,
        createdAt: new Date().toISOString(),
        dueDate: null,
      },
      report: null,
      invoice: null,
    };

    const { getByLabelText } = render(
      <JobCard
        job={mockJob}
        thumbnailUri={null}
        documentSummary={mockDocSummary}
        statusKind="quote"
        onPress={mockOnPress}
      />
    );

    const card = getByLabelText(/Kitchen Refit/);
    expect(card.props.accessibilityLabel).toContain('Quote');
  });
});
