# 🧪 PetCare System - Complete Testing Guide

## 📋 Prerequisites

Before testing, make sure:
1. ✅ Server is running on `http://localhost:4000`
2. ✅ Frontend is running on `http://localhost:3001`
3. ✅ MySQL database is running with `petcare` database
4. ✅ Migrations have been run: `npm run migrate`

**Start the system:**
```bash
npm run dev:all
```

Wait 10-15 seconds for both to be ready, then visit: **http://localhost:3001**

---

## ✅ Test 1: Browse Home Page

### Steps:
1. Open **http://localhost:3001** in your browser
2. You should see the PetCare homepage with:
   - Navigation menu (Home, Services, Doctors, Appointments, My Pets, Payments, Notifications, Dashboard)
   - Welcome banner with doctor image
   - Quick action buttons

### Expected Result:
- ✅ Page loads without errors
- ✅ Navigation menu is visible
- ✅ All buttons are clickable

**Screenshot Area:** Hero section with welcome message

---

## ✅ Test 2: Browse Doctors Page

### Steps:
1. Click **"Doctors"** in the navigation menu
2. You should see a list of doctors with:
   - Doctor name
   - Specialization (e.g., "General Practice")
   - Rating (⭐ stars)
   - Experience (years)
   - Bio
   - "Book Appointment" button

### What to look for:
- ✅ At least 5-10 doctors display
- ✅ Each doctor card shows complete info
- ✅ Doctor images load (or placeholder)

**Interactive Test:**
- Click on any doctor card
- A modal should appear with full details
- Click "Book Appointment" button
- Should navigate to Appointments page with doctor pre-selected

---

## ✅ Test 3: Browse Services Page

### Steps:
1. Click **"Services"** in the navigation menu
2. You should see cards for available services:
   - Service name (e.g., "Checkup", "Vaccination")
   - Description
   - Cost (e.g., "$50.00")
   - Category

### What to look for:
- ✅ Multiple services display (Checkup, Vaccination, Dental, etc.)
- ✅ Pricing is correct
- ✅ Each has a "Book Now" button

**Interactive Test:**
- Click "Book Now" on any service
- Should navigate to Appointments page with service pre-selected

---

## ✅ Test 4: Book an Appointment (⭐ MAIN FEATURE)

### Steps:

#### 4.1 Navigate to Appointments
1. Click **"Appointments"** in navigation menu
2. You should see two sections:
   - **Booking Form** (top)
   - **My Appointments** (bottom)

#### 4.2 Fill Owner Details
1. In the booking form, fill in:
   ```
   Owner Name:  John Smith
   Email:       john@example.com
   Phone:       555-1234567
   ```

#### 4.3 Fill Pet Details
1. Fill in:
   ```
   Pet Name:    Buddy
   Type:        Dog
   Breed:       Labrador
   Age:         3
   Gender:      Male
   ```

#### 4.4 Select Service
1. Click dropdown: **"Select Service"**
2. Choose one: e.g., **"Checkup - $50.00"**
3. Notice: Estimated Cost updates below (e.g., "$50.00")

#### 4.5 Select Doctor
1. Click dropdown: **"Select Doctor"**
2. Choose one: e.g., **"Dr. Smith"**
3. **Wait 2-3 seconds** - available time slots should load

#### 4.6 Select Time Slot
After doctor selected, you should see:
- Calendar grouped by dates (e.g., "Fri Nov 21", "Sat Nov 22")
- Time slots under each date (e.g., "09:00", "14:00", "18:00")
- Some slots might be grayed out (already booked)

**Select a slot:**
1. Click on an available (not grayed out) time slot
2. The radio button should be selected
3. You should see a checkmark

#### 4.7 Submit Booking
1. Click **"Book Appointment"** button (blue button)
2. Button text changes to "Booking..." (loading state)
3. **Wait 2-3 seconds...**

### Expected Results:

#### ✅ Success Scenario:
1. **Green success toast appears** (bottom right) saying:
   ```
   ✓ Appointment booked successfully!
   ```
2. **Form clears** (all fields reset to empty)
3. **New appointment appears** in "My Appointments" list below
4. Appointment shows:
   - Pet Name: Buddy
   - Service: Checkup
   - Date & Time: (the selected slot)
   - Status: **Scheduled** (green badge)
5. **Notification page updated** (check next)

#### ❌ If It Fails:
- Red error toast appears with message
- Check:
  - Browser console (F12) for errors
  - Server logs for error message
  - Database connection is working

---

## ✅ Test 5: Check Notifications

### Steps:
1. Click **"Notifications"** in navigation menu
2. You should see a list of notifications with:
   - Message text
   - Type icon (📅 Appointment, 💳 Payment, ⏰ Reminder, ⚙️ System)
   - Timestamp (e.g., "Nov 12, 2025, 10:30 AM")
   - Read/Unread status

### What to Look For:

#### After booking appointment:
- A **NEW notification** at top should say:
  ```
  "New appointment scheduled (id=XX)"
  📅 Appointment type
  ```

#### Existing sample notifications:
- "Your appointment is confirmed"
- "Reminder: Vaccination due for Fluffy"
- "Payment received for appointment #102"

### Interactive Test - Mark as Read:

1. Find a notification that says **"Unread"** (it won't be faded)
2. Click the **✓ checkmark button** on the right
3. **Expected:**
   - Notification becomes faded (grayed out)
   - Checkmark disappears
   - UI updates immediately

### Filter by Type:

1. At top, click tabs: **"All" | "Appointment" | "Payment" | "Reminder" | "System"**
2. List should filter to show only selected type
3. Click "All" to show everything again

---

## ✅ Test 6: View Your Appointments

### Steps:
1. Go to **"Appointments"** page
2. Scroll to **"My Appointments"** section (below booking form)
3. You should see a table with:
   - Pet Name
   - Service
   - Date & Time
   - Status (badge: Scheduled/Completed/Cancelled)
   - Actions (Reschedule, Cancel)

### What to Check:
- ✅ Your newly booked appointment appears
- ✅ Status shows as "Scheduled" (green)
- ✅ Date/time is correct
- ✅ Service name is correct

### Pagination:
- If more than 5 appointments, pagination controls appear at bottom
- Click **"Next"** or **"Previous"** to navigate pages

---

## ✅ Test 7: Cancel an Appointment

### Steps:
1. In **"My Appointments"** table, find your recently booked appointment
2. Click **"Cancel"** button (red text, bottom right of row)
3. A confirmation dialog appears asking:
   ```
   "Are you sure you want to cancel this appointment?"
   ```

### Do This:
1. Click **"OK"** to confirm

### Expected Results:
- ✅ Appointment status changes to **"Cancelled"** (red badge)
- ✅ Red toast appears: **"✓ Appointment cancelled."**
- ✅ Actions disappear (no more Reschedule/Cancel buttons)
- ✅ **New notification appears** in Notifications page saying:
  ```
  "Appointment (id=XX) was cancelled"
  ```
- ✅ **Time slot becomes available again** for other users

---

## ✅ Test 8: Reschedule an Appointment

### Prerequisites:
- Must have at least ONE "Scheduled" appointment

### Steps:
1. In **"My Appointments"** table, find a "Scheduled" appointment
2. Click **"Reschedule"** button
3. A modal dialog opens titled **"Reschedule Appointment"** with:
   - Doctor dropdown
   - Available Slots dropdown

### Do This:
1. Click **"Doctor"** dropdown
2. Select a **different doctor** (or same one)
3. **Wait 2-3 seconds** for slots to load
4. Click **"Available Slot"** dropdown
5. Select a **different time slot**
6. Click **"Save Changes"** button

### Expected Results:
- ✅ Modal closes
- ✅ Appointment in list updates with new:
   - Doctor name
   - Date and time
- ✅ Old slot becomes available again
- ✅ New slot is marked as booked
- ✅ Green toast: **"✓ Appointment rescheduled successfully!"**

---

## ✅ Test 9: View Pet Profiles

### Steps:
1. Click **"My Pets"** in navigation menu
2. You should see:
   - List of pet cards
   - Pet name
   - Type (Dog, Cat, etc.)
   - Breed
   - Age
   - Vaccination status
   - Last visit date

### What to Check:
- ✅ Pets that were created during appointment bookings appear here
- ✅ Pet details are correct
- ✅ Vaccination status displays

### Interactive Test:
- Click on a pet card to expand more details
- You should see:
  - Pet image (or placeholder)
  - Upcoming appointments for this pet
  - Medical history (if any)

---

## ✅ Test 10: View Payments

### Steps:
1. Click **"Payments"** in navigation menu
2. You should see a table with:
   - Appointment ID
   - Pet Name
   - Owner
   - Service
   - Amount ($)
   - Status (Pending/Paid)

### What to Check:
- ✅ Your booked appointments appear here
- ✅ Amount matches the service cost
- ✅ Status shows "Pending" or "Paid"

### Interactive Test:
- Click on any payment row to see full details
- You should see appointment details and full payment info

---

## ✅ Test 11: Admin Features

### Check Doctor Availability (Real-time):

#### Step 1: Note a Booked Slot
1. Go to Appointments page
2. Note which doctor and time slot you booked
3. Example: Dr. Smith, Fri Nov 21, 09:00 AM

#### Step 2: Refresh Slots
1. Select the same doctor again
2. Look at available slots
3. **Expected:** The slot you booked should be grayed out with "(Booked)" label

#### Step 3: After Cancellation
1. Cancel that appointment (from Test 7)
2. Select the doctor again
3. **Expected:** Slot is now available again (not grayed out)

---

## ✅ Test 12: Dark Mode Toggle

### Steps:
1. Click the **moon/sun icon** in top right corner
2. Entire page should switch between:
   - Light mode (white background)
   - Dark mode (dark background)

### What to Check:
- ✅ All text remains readable
- ✅ Colors adjust properly
- ✅ Works on all pages

---

## ✅ Test 13: Theme Persistence

### Steps:
1. Switch to dark mode
2. Refresh page (F5 or Cmd+R)
3. **Expected:** Dark mode persists (theme is saved)

---

## ✅ Test 14: Responsive Design

### Steps:
1. Press F12 to open Developer Tools
2. Click **device toggle icon** (top left of DevTools)
3. Test on different screen sizes:
   - **iPhone 12** (390px)
   - **iPad** (768px)
   - **Desktop** (1920px)

### What to Check:
- ✅ Layout adapts to screen size
- ✅ Navigation is accessible (hamburger menu on mobile)
- ✅ Forms are readable
- ✅ Tables scroll horizontally on mobile

---

## ✅ Test 15: Browser Console

### Check for Errors:

1. Press **F12** to open Developer Tools
2. Go to **Console** tab
3. **Expected:** No red error messages

### What's Normal to See:
- ℹ️ Blue info messages (ok)
- ⚠️ Yellow warnings (ok)
- ❌ Red errors (BAD - screenshot and report)

### If You See Errors:
1. Take a screenshot of the console
2. Note the exact error message
3. Check network tab (see API calls below)

---

## ✅ Test 16: Network API Calls

### Steps:
1. Press **F12** → Go to **Network** tab
2. Perform an action (e.g., book appointment)
3. You should see API calls like:

| Method | URL | Status | Result |
|--------|-----|--------|--------|
| GET | `/doctors` | 200 | ✅ Success |
| GET | `/services` | 200 | ✅ Success |
| GET | `/doctors/1/availability` | 200 | ✅ Success |
| POST | `/appointments` | 201 | ✅ Created |
| GET | `/appointments` | 200 | ✅ Success |
| PATCH | `/appointments/1` | 200 | ✅ Updated |
| GET | `/notifications` | 200 | ✅ Success |

### What to Check:
- ✅ All requests return **200** or **201** (success)
- ✅ No **404** (not found) or **500** (server error)
- ✅ Response time < 1 second

### View Response:
1. Click any API call
2. Go to **Response** tab
3. Should see JSON data (e.g., doctor list, appointment details)

---

## 🧪 Test 17: Run Automated E2E Test

### Prerequisites:
- Backend server must be running on port 4000

### Steps:
```bash
npm run test:e2e
```

### Expected Output:
```
🧪 Starting E2E Integration Test...

✅ Step 1: Checking slot 211 initial status...
✅ Step 2: Creating appointment...
✅ Step 3: Verifying slot is marked as booked...
✅ Step 4: Checking for appointment notification...
✅ Step 5: Cancelling appointment...
✅ Step 6: Verifying slot is unmarked after cancellation...
✅ Step 7: Checking for cancellation notification...

✅ All tests passed!
```

### If Test Fails:
1. Check MySQL is running
2. Check database exists: `SHOW DATABASES;`
3. Check migrations ran: `npm run migrate`
4. Check server is running on port 4000

---

## 🔧 Troubleshooting Guide

### Issue: "Cannot reach localhost:3001"

**Solution:**
```bash
# Kill any process on port 3001
lsof -i :3001 | grep -v PID | awk '{print $2}' | xargs kill -9

# Restart
npm run dev:all
```

---

### Issue: "Cannot connect to database"

**Check:**
1. MySQL is running:
   ```bash
   mysql -u root -p
   ```
2. Database exists:
   ```bash
   mysql -u root -p -e "SHOW DATABASES;"
   ```
3. Env file is correct:
   ```bash
   cat server/.env
   ```

---

### Issue: "Appointments not saving"

**Check:**
1. Backend logs show errors
2. Network tab shows 500 error
3. Browser console shows errors
4. Database migrations ran:
   ```bash
   npm run migrate
   ```

---

### Issue: "Slots not marking as booked"

**Check:**
1. Trigger exists:
   ```bash
   mysql -u root -p petcare -e "SHOW TRIGGERS;"
   ```
2. Database connection is working
3. Refresh page and try booking again

---

### Issue: "No notifications appearing"

**Check:**
1. Notifications table exists:
   ```bash
   mysql -u root -p petcare -e "SHOW TABLES LIKE 'notifications';"
   ```
2. Migrations ran successfully:
   ```bash
   npm run migrate
   ```
3. Try refreshing notifications page (it polls every 30 seconds)

---

## 📊 Quick Testing Checklist

Print this out and check off each item:

- [ ] Home page loads
- [ ] Doctors page displays doctors
- [ ] Services page displays services
- [ ] Can book appointment
- [ ] Appointment appears in list
- [ ] Notification created for booking
- [ ] Can cancel appointment
- [ ] Notification created for cancellation
- [ ] Slot becomes available after cancel
- [ ] Can reschedule appointment
- [ ] Pet profiles display
- [ ] Payments page shows costs
- [ ] Dark mode works
- [ ] No console errors
- [ ] Network API calls successful
- [ ] E2E test passes

---

## 🎯 Test Results Summary

After completing all tests above, fill in:

| Test | Status | Notes |
|------|--------|-------|
| Home Page | ✅/❌ | |
| Doctors | ✅/❌ | |
| Services | ✅/❌ | |
| Book Appointment | ✅/❌ | |
| View Appointments | ✅/❌ | |
| Notifications | ✅/❌ | |
| Cancel Appointment | ✅/❌ | |
| Reschedule | ✅/❌ | |
| Pet Profiles | ✅/❌ | |
| Payments | ✅/❌ | |
| Dark Mode | ✅/❌ | |
| Console Errors | ✅/❌ | |
| API Calls | ✅/❌ | |
| E2E Test | ✅/❌ | |

---

## 📞 Need Help?

If any test fails:

1. **Check the docs:**
   - `README_FULL.md` - Full reference
   - `QUICKSTART.md` - Setup help
   - `IMPLEMENTATION_SUMMARY.md` - Feature details

2. **Run diagnostics:**
   ```bash
   # Check server health
   curl http://localhost:4000/api/health
   
   # Check database
   mysql -u root -p petcare -e "SELECT COUNT(*) FROM appointment;"
   
   # Check notifications
   mysql -u root -p petcare -e "SELECT * FROM notifications LIMIT 5;"
   ```

3. **Restart everything:**
   ```bash
   npm run migrate
   npm run dev:all
   ```

---

**Good luck testing! 🚀 If all tests pass, your PetCare system is working perfectly! ✅**
