import { globSync } from 'glob';
import path from 'path';

describe('app/ folder structure', () => {
  it('should not contain any test files', () => {
    const appDir = path.join(__dirname, '..', 'app');
    
    // Recursively find all test files in app/
    const found = globSync('**/*.{test,spec}.{ts,tsx,js,jsx}', { 
      cwd: appDir,
      absolute: true,
    });
    
    expect(found).toEqual([]);
  });
});
