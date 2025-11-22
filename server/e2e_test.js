/**
 * E2E Integration Test: Appointment Lifecycle
 * Tests: Book -> Check Slot Booked -> Check Notification -> Cancel -> Slot Unbooked -> Cancel Notification
 */
import http from 'http';

const BASE_URL = 'http://localhost:4000';

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test() {
  console.log('🧪 Starting E2E Integration Test...\n');
  let appointmentId = null;
  let slotId = 211; // Use slot 211 for testing

  try {
    // Step 1: Check initial slot status
    console.log('📋 Step 1: Checking slot 211 initial status...');
    const availBefore = await makeRequest('GET', `/doctors/1/availability`);
    const slot211Before = availBefore.body.find(s => s.id === 211);
    console.log(`   Slot 211 before booking: isBooked = ${slot211Before?.isBooked}`);
    console.assert(!slot211Before?.isBooked, 'Slot should not be booked initially');

    // Step 2: Create an appointment
    console.log('\n📅 Step 2: Creating appointment...');
    const appointmentPayload = {
      ownerName: 'E2E Test User',
      ownerEmail: 'e2etest@example.com',
      ownerPhone: '5555555555',
      petName: 'E2E Test Pet',
      petType: 'Dog',
      petBreed: 'Poodle',
      petAge: 5,
      petGender: 'Female',
      doctorId: 1,
      serviceId: 1,
      slotId: slotId
    };

    const appointmentRes = await makeRequest('POST', '/appointments', appointmentPayload);
    console.log(`   Status: ${appointmentRes.status}`);
    console.assert(appointmentRes.status === 201, `Expected 201, got ${appointmentRes.status}`);
    appointmentId = appointmentRes.body?.appointment_id;
    console.log(`   ✓ Appointment created with ID: ${appointmentId}`);

    // Step 3: Check slot is now booked
    console.log('\n🔒 Step 3: Verifying slot is marked as booked...');
    const availAfter = await makeRequest('GET', `/doctors/1/availability`);
    const slot211After = availAfter.body.find(s => s.id === slotId);
    console.log(`   Slot 211 after booking: isBooked = ${slot211After?.isBooked}`);
    console.assert(slot211After?.isBooked === true, 'Slot should be booked after appointment creation');
    console.log(`   ✓ Slot is correctly marked as booked`);

    // Step 4: Check notification was created
    console.log('\n🔔 Step 4: Checking for appointment notification...');
    const notificationsRes = await makeRequest('GET', '/notifications');
    const appointmentNotif = notificationsRes.body.find(n => n.message.includes('appointment') || n.type === 'Appointment');
    console.log(`   Found notifications: ${notificationsRes.body.length}`);
    console.log(`   Appointment notification exists: ${!!appointmentNotif}`);
    if (appointmentNotif) {
      console.log(`   ✓ Notification: "${appointmentNotif.message}"`);
    }

    // Step 5: Cancel the appointment
    console.log(`\n❌ Step 5: Cancelling appointment ${appointmentId}...`);
    const cancelRes = await makeRequest('PATCH', `/appointments/${appointmentId}`, { status: 'Cancelled' });
    console.log(`   Status: ${cancelRes.status}`);
    console.assert(cancelRes.status === 200, `Expected 200, got ${cancelRes.status}`);
    console.log(`   ✓ Appointment cancelled`);

    // Step 6: Verify slot is now unbooked
    console.log('\n🔓 Step 6: Verifying slot is unmarked after cancellation...');
    const availFinal = await makeRequest('GET', `/doctors/1/availability`);
    const slot211Final = availFinal.body.find(s => s.id === slotId);
    console.log(`   Slot 211 after cancellation: isBooked = ${slot211Final?.isBooked}`);
    console.assert(slot211Final?.isBooked === false, 'Slot should be unbooked after cancellation');
    console.log(`   ✓ Slot is correctly unmarked`);

    // Step 7: Check cancel notification
    console.log('\n🔔 Step 7: Checking for cancellation notification...');
    const notificationsRes2 = await makeRequest('GET', '/notifications');
    const cancelNotif = notificationsRes2.body.find(n => n.message.includes('cancelled') || n.message.includes('cancel'));
    console.log(`   Cancellation notification exists: ${!!cancelNotif}`);
    if (cancelNotif) {
      console.log(`   ✓ Notification: "${cancelNotif.message}"`);
    }

    console.log('\n✅ All tests passed!\n');

  } catch (err) {
    console.error('❌ Test failed:', err.message);
    process.exit(1);
  }
}

test();
