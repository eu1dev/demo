// Set USE_MOCK to false once the real API is running.
// If the pages are NOT served by the API project, set API_BASE to e.g. 'https://localhost:7001/api'.
const CONFIG = { USE_MOCK: true, API_BASE: '/api' };

async function api(method, path, body) {
  if (CONFIG.USE_MOCK) return mockRequest(method, path, body);
  let res;
  try {
    res = await fetch(CONFIG.API_BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    throw {
      status: 0,
      message: 'Cannot reach the API. Check that it is running and that API_BASE is correct.',
    };
  }
  if (res.status === 204) return null;
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    /* no body */
  }
  if (!res.ok)
    throw {
      status: res.status,
      message: (data && data.message) || 'Request failed (' + res.status + ').',
    };
  return data;
}