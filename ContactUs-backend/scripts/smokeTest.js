/**
 * Lightweight smoke test (no framework/dependency needed — uses Node's
 * built-in fetch). Requires the server to already be running (see README).
 * Verifies the public root responds and the public contact endpoint
 * rejects invalid input as expected.
 */
const BASE_URL = process.env.SMOKE_TEST_URL || `http://localhost:${process.env.PORT || 5000}`;

async function main() {
  const root = await fetch(`${BASE_URL}/`);
  if (!root.ok) {
    throw new Error(`GET / failed with status ${root.status}`);
  }
  const rootBody = await root.json();
  if (rootBody.success !== true) {
    throw new Error('GET / did not return success: true');
  }

  const invalidSubmit = await fetch(`${BASE_URL}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  if (invalidSubmit.status !== 400) {
    throw new Error(`POST /api/contact with empty body expected 400, got ${invalidSubmit.status}`);
  }

  const unauthorizedList = await fetch(`${BASE_URL}/api/contact`);
  if (unauthorizedList.status !== 401) {
    throw new Error(`GET /api/contact without auth expected 401, got ${unauthorizedList.status}`);
  }

  const unauthorizedDelete = await fetch(`${BASE_URL}/api/contact/000000000000000000000000`, {
    method: 'DELETE',
  });
  if (unauthorizedDelete.status !== 401) {
    throw new Error(`DELETE /api/contact/:id without auth expected 401, got ${unauthorizedDelete.status}`);
  }

  console.log(`Smoke test passed against ${BASE_URL}`);
}

main().catch((error) => {
  console.error('Smoke test failed:', error.message);
  process.exitCode = 1;
});
