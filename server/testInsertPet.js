(async () => {
  try {
    const res = await fetch('http://localhost:4000/pets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'AutomatedTestPet', type: 'Dog', breed: 'TestBreed', age: 1, gender: 'Male', ownerId: 1 })
    });
    const text = await res.text();
    console.log('Status:', res.status, 'Content-Type:', res.headers.get('content-type'));
    try {
      const json = JSON.parse(text);
      console.log('Insert response (json):', json);
    } catch (e) {
      console.log('Insert response (text):', text.substring(0, 1000));
    }
  } catch (err) {
    console.error('Insert error', err);
  }
})();
