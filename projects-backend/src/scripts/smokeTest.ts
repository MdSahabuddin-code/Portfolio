/**
 * Lightweight smoke test (no framework/dependency needed — uses Node's
 * built-in fetch). Requires the server to already be running (see README).
 * Verifies the health endpoint and that the public projects list responds.
 */
const BASE_URL = process.env.SMOKE_TEST_URL || `http://localhost:${process.env.PORT || 5001}`;

async function main() {
  const health = await fetch(`${BASE_URL}/health`);
  if (!health.ok) {
    throw new Error(`GET /health failed with status ${health.status}`);
  }
  const healthBody = await health.json();
  if (healthBody.success !== true) {
    throw new Error('GET /health did not return success: true');
  }

  const projects = await fetch(`${BASE_URL}/api/projects`);
  if (!projects.ok) {
    throw new Error(`GET /api/projects failed with status ${projects.status}`);
  }
  const projectsBody = await projects.json();
  if (projectsBody.success !== true) {
    throw new Error('GET /api/projects did not return success: true');
  }

  console.log(`Smoke test passed against ${BASE_URL}`);
}

main().catch((error) => {
  console.error('Smoke test failed:', error.message);
  process.exitCode = 1;
});
