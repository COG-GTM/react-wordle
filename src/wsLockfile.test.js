import fs from 'fs';
import path from 'path';

// CVE-2026-140009: ws memory exhaustion, fixed in 8.23.0, 7.5.14, 6.2.7, 5.2.8
const FIXED = { 8: [23, 0], 7: [5, 14], 6: [2, 7], 5: [2, 8] };

const isFixed = version => {
  const [major, minor, patch] = version.split('.').map(Number);
  const fixed = FIXED[major];
  if (!fixed) return major > 8;
  return minor > fixed[0] || (minor === fixed[0] && patch >= fixed[1]);
};

test('package-lock.json has no ws version vulnerable to CVE-2026-140009', () => {
  const lock = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'package-lock.json'), 'utf8')
  );
  const wsVersions = [];
  const collectV1 = (deps = {}, prefix = '') =>
    Object.entries(deps).forEach(([name, pkg]) => {
      const key = `${prefix}node_modules/${name}`;
      if (name === 'ws') wsVersions.push(`${key}@${pkg.version}`);
      collectV1(pkg.dependencies, `${key}/`);
    });

  if (lock.packages) {
    Object.entries(lock.packages)
      .filter(([key]) => key.endsWith('node_modules/ws'))
      .forEach(([key, pkg]) => wsVersions.push(`${key}@${pkg.version}`));
  } else {
    collectV1(lock.dependencies);
  }

  expect(wsVersions.length).toBeGreaterThan(0);
  expect(wsVersions.filter(entry => !isFixed(entry.split('@').pop()))).toEqual(
    []
  );
});
