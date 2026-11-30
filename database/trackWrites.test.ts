import type { SQLiteDatabase } from 'expo-sqlite';

import { wrapTrackedWrites } from './client';

describe('wrapTrackedWrites', () => {
  it('forwards variadic bind params through runAsync', async () => {
    const runAsync = jest.fn(async (_source: string, ..._args: unknown[]) => ({
      changes: 1,
      lastInsertRowId: 0,
    }));
    const getFirstAsync = jest.fn(async () => null);
    const getAllAsync = jest.fn(async () => []);
    const execAsync = jest.fn(async () => undefined);
    const withTransactionAsync = jest.fn(async (task: () => Promise<void>) => {
      await task();
    });

    const db = {
      runAsync,
      getFirstAsync,
      getAllAsync,
      execAsync,
      withTransactionAsync,
    } as unknown as SQLiteDatabase;

    const onWrite = jest.fn();
    const wrapped = wrapTrackedWrites(db, onWrite);

    await wrapped.runAsync(
      'UPDATE documents SET status = ?, acceptedAt = ?, updatedAt = ? WHERE id = ? AND kind = ?',
      'accepted',
      '2026-11-28T00:00:00.000Z',
      '2026-11-28T00:00:00.000Z',
      'doc-1',
      'quote'
    );

    expect(runAsync).toHaveBeenCalledTimes(1);
    expect(runAsync).toHaveBeenCalledWith(
      'UPDATE documents SET status = ?, acceptedAt = ?, updatedAt = ? WHERE id = ? AND kind = ?',
      'accepted',
      '2026-11-28T00:00:00.000Z',
      '2026-11-28T00:00:00.000Z',
      'doc-1',
      'quote'
    );
    expect(onWrite).toHaveBeenCalledTimes(1);
  });

  it('forwards a single bind param and no-arg calls', async () => {
    const runAsync = jest.fn(async () => ({ changes: 0, lastInsertRowId: 0 }));
    const db = {
      runAsync,
      getFirstAsync: jest.fn(),
      getAllAsync: jest.fn(),
      execAsync: jest.fn(),
      withTransactionAsync: jest.fn(),
    } as unknown as SQLiteDatabase;

    const wrapped = wrapTrackedWrites(db, jest.fn());

    await wrapped.runAsync('SELECT 1');
    expect(runAsync).toHaveBeenCalledWith('SELECT 1');

    await wrapped.runAsync('DELETE FROM documents WHERE id = ?', 'doc-1');
    expect(runAsync).toHaveBeenCalledWith('DELETE FROM documents WHERE id = ?', 'doc-1');
  });

  it('forwards variadic binds through getFirstAsync and getAllAsync', async () => {
    const getFirstAsync = jest.fn(async () => ({ id: 'a' }));
    const getAllAsync = jest.fn(async () => [{ id: 'a' }, { id: 'b' }]);
    const db = {
      runAsync: jest.fn(),
      getFirstAsync,
      getAllAsync,
      execAsync: jest.fn(),
      withTransactionAsync: jest.fn(),
    } as unknown as SQLiteDatabase;

    const wrapped = wrapTrackedWrites(db, jest.fn());

    await wrapped.getFirstAsync('SELECT * FROM documents WHERE id = ? AND kind = ?', 'doc-1', 'quote');
    expect(getFirstAsync).toHaveBeenCalledWith(
      'SELECT * FROM documents WHERE id = ? AND kind = ?',
      'doc-1',
      'quote'
    );

    await wrapped.getAllAsync('SELECT * FROM documents WHERE jobId = ? AND status = ?', 'job-1', 'sent');
    expect(getAllAsync).toHaveBeenCalledWith(
      'SELECT * FROM documents WHERE jobId = ? AND status = ?',
      'job-1',
      'sent'
    );
  });
});
