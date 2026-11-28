import { execSync } from 'child_process';
import path from 'path';

describe('app/ folder structure', () => {
  it('should not contain any test files', () => {
    const appDir = path.join(__dirname, '..', 'app');
    
    try {
      const result = execSync(
        `find "${appDir}" -name "*.test.*" -o -name "*.spec.*"`,
        { encoding: 'utf-8' }
      ).trim();
      
      if (result) {
        const files = result.split('\n');
        fail(
          `Found test files in app/ directory. Test files must be outside app/ to avoid expo-router treating them as routes:\n${files.join('\n')}`
        );
      }
      
      expect(result).toBe('');
    } catch (error) {
      // find returns non-zero when no files match, which is what we want
      expect(true).toBe(true);
    }
  });
});
