// Runs before every test file.
import '@testing-library/jest-dom/vitest'; // adds matchers like toBeInTheDocument()
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Pages load on demand, which can take over a second (the default) on a busy computer.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup(); // unmount whatever the previous test rendered
  window.sessionStorage.clear(); // nobody has been chosen as watching
  window.localStorage.clear(); // start every test with an empty My List
});
