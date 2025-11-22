(async () => {
  try {
    for (const path of ['/pets', '/api/pets', '/doctors', '/api/doctors']) {
      try {
        const res = await fetch(`http://localhost:4000${path}`);
        const json = res.ok ? await res.json() : { status: res.status, text: await res.text() };
        console.log(path, '=>', Array.isArray(json) ? `OK (${json.length} rows)` : json);
      } catch (err) {
        console.error(path, 'request error', err.message || err);
      }
    }
  } catch (e) {
    console.error('fatal', e);
  }
})();
