(async () => {
  try {
    const res = await fetch('http://localhost:4000/api/health');
    const data = await res.json();
    console.log('health:', data);
  } catch (err) {
    console.error('request error', err);
  }
})();
