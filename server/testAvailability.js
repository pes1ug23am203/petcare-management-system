(async () => {
  try {
    console.log('Testing /doctors/1/availability endpoint...');
    const res = await fetch('http://localhost:4000/doctors/1/availability');
    if (!res.ok) {
      console.log('Error:', res.status, await res.text());
      return;
    }
    const slots = await res.json();
    console.log(`Found ${slots.length} available slots for doctor 1:`);
    if (slots.length > 0) {
      console.table(slots.slice(0, 10));
    }
  } catch (err) {
    console.error('Fetch Error:', err.message || err);
    console.error('Stack:', err.stack);
  }
})();
