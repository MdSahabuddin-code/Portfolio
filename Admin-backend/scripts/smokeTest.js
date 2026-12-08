/**
 * Lightweight smoke test (no framework/dependency needed — uses Node's
 * built-in fetch). Requires the server to already be running (see README).
 * Verifies the health endpoint responds and that protected routes reject
 * unauthenticated requests.
 */
const BASE_URL = process.env.SMOKE_TEST_URL || `http://localhost:${process.env.PORT || 5002}`;

async function main() {
  const health = await fetch(`${BASE_URL}/health`);
  if (!health.ok) {
    throw new Error(`GET /health failed with status ${health.status}`);
  }
  const healthBody = await health.json();
  if (healthBody.success !== true) {
    throw new Error('GET /health did not return success: true');
  }

  const dashboard = await fetch(`${BASE_URL}/api/dashboard`);
  if (dashboard.status !== 401) {
    throw new Error(`GET /api/dashboard without auth expected 401, got ${dashboard.status}`);
  }

  console.log(`Smoke test passed against ${BASE_URL}`);
}

main().catch((error) => {
  console.error('Smoke test failed:', error.message);
  process.exitCode = 1;
});
