# 🎬 PetCare Website - Visual Step-by-Step Walkthrough

## 🚀 Getting Started (First Time Setup)

### Step 1: Start the Servers

Open PowerShell/Terminal and run:

```powershell
cd D:\study\Assignment\DBMS\petcare - Copy
npm run dev:all
```

You should see:
```
[0] [nodemon] starting `node server/index.js`
[0] ✅ Connected to MySQL database: petcare
[0] 🚀 PetCare backend running on http://localhost:4000

[1] ➜  Local:   http://localhost:3001/
```

### Step 2: Open in Browser

Open a new browser tab and go to:
```
http://localhost:3001
```

---

## 📱 Website Layout

When you load the site, you'll see:

```
┌─────────────────────────────────────────────────────┐
│  🐾 PetCare  [Home][Services][Doctors][Appts]...  │ ← Navigation
├─────────────────────────────────────────────────────┤
│                                                     │
│        Welcome to PetCare Management System        │
│                                                     │
│  [Find a Doctor]  [Book Appointment]  [View Pets] │ ← Action Buttons
│                                                     │
├─────────────────────────────────────────────────────┤
│  Footer with info                                   │
└─────────────────────────────────────────────────────┘
```

---

## ✅ WORKFLOW 1: Book Your First Appointment

### Phase 1: Navigate to Appointments Page

**Click Path:** Home Menu → `Appointments`

You'll see two main areas:
1. **TOP**: Booking Form (large form with blue "Book Appointment" button)
2. **BOTTOM**: My Appointments (table showing your appointments)

### Phase 2: Fill Owner Information (Top Left)

Look for box labeled **"Owner Details"**

Fill in:
```
Full Name:     John Smith
Email:         john.smith@example.com
Phone Number:  555-123-4567
```

### Phase 3: Fill Pet Information (Top Right)

Look for box labeled **"Pet Details"**

Fill in:
```
Pet's Name:    Max
Type:          Dog
Breed:         Golden Retriever
Age:           4
Gender:        Male  (dropdown)
```

### Phase 4: Select Service (Middle Section)

Look for **"Appointment Details"** box

**Step 1:** Click dropdown **"Select Service"**

You'll see options like:
```
- Checkup - $50
- Vaccination - $35
- Dental - $75
- Grooming - $40
- Emergency - $100
```

**Select:** Checkup - $50

**Result:** You should see text appear:
```
Estimated Cost: $50.00
```

### Phase 5: Select Doctor (Middle Section)

**Step 1:** Click dropdown **"Select Doctor"**

You'll see a list:
```
- Dr. Smith
- Dr. Johnson
- Dr. Williams
- Dr. Brown
...
```

**Select:** Dr. Smith

**WAIT 2-3 seconds** - The system loads available time slots

### Phase 6: Select Time Slot (Middle Section)

After doctor is selected, you'll see:

```
┌─ Fri, Nov 21 ────┐  ┌─ Sat, Nov 22 ────┐  ┌─ Sun, Nov 23 ────┐
│ ○ 09:00          │  │ ○ 09:00          │  │ ○ 09:00          │
│ ○ 14:00          │  │ ○ 14:00          │  │ ○ 14:00          │
│ ○ 18:00          │  │ ○ 18:00          │  │ ○ 18:00          │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

Some slots might look grayed out like:
```
⊗ 09:00 (Booked)
```

**Select:** Click on any available slot (○), e.g., Friday 09:00

The radio button should fill in: ⦿

### Phase 7: Click "Book Appointment" Button

At the bottom of form, click the large **blue button**: `Book Appointment`

### Phase 8: Wait for Confirmation

The button text changes to: `Booking...`

After 1-2 seconds, you should see:

**GREEN SUCCESS MESSAGE** (bottom right corner):
```
✓ Appointment booked successfully!
```

The form clears (all fields become empty).

### Phase 9: Check Your Appointment

Scroll down to **"My Appointments"** section.

You should see a table with your new appointment:

```
┌──────────┬──────────┬─────────────────────┬───────────┬─────────┐
│ Pet Name │ Service  │ Date & Time         │ Status    │ Actions │
├──────────┼──────────┼─────────────────────┼───────────┼─────────┤
│ Max      │ Checkup  │ Nov 21, 2025 09:00  │ Scheduled │ ⟲ ✕    │
└──────────┴──────────┴─────────────────────┴───────────┴─────────┘
```

The **Status** should be green: `Scheduled`

---

## ✅ WORKFLOW 2: Check Notifications

### Step 1: Click Notifications in Menu

**Click Path:** Top Navigation → `Notifications`

### Step 2: Look for New Notification

You should see your new notification at the top:

```
📅 New appointment scheduled (id=XX)
Nov 12, 2025, 10:30 AM
[✓ Mark as Read]  ← Click this checkmark
```

### Step 3: Mark as Read (Optional)

Click the **white checkmark button** on the right side.

The notification becomes grayed out.

### Step 4: Filter by Type

At the top, click tabs:
- **All** (shows everything)
- **Appointment** (only appointment notifications)
- **Payment** (only payment notifications)
- **Reminder** (only reminders)
- **System** (only system messages)

Try clicking **"Appointment"** tab - your notification should still show.

---

## ✅ WORKFLOW 3: Cancel an Appointment

### Step 1: Go Back to Appointments

**Click Path:** Top Navigation → `Appointments`

### Step 2: Find Your Appointment

Scroll down to **"My Appointments"** table.

Find the appointment you just created (Max, Checkup, Nov 21).

### Step 3: Click Cancel Button

In the Actions column, click the red **✕** button.

A popup appears:
```
┌─────────────────────────────────────────┐
│ Are you sure you want to cancel this    │
│ appointment?                             │
│                                          │
│ [Cancel]  [OK]                          │
└─────────────────────────────────────────┘
```

### Step 4: Confirm Cancellation

Click **OK** button.

### Step 5: Verify Changes

**In the table:**
- Status changes to red: `Cancelled`
- Action buttons (✕ Cancel, ⟲ Reschedule) disappear

**At bottom right:** Green message appears:
```
✓ Appointment cancelled.
```

**In Notifications page:**
- New notification appears: 
```
🔴 Appointment (id=XX) was cancelled
```

---

## ✅ WORKFLOW 4: Reschedule an Appointment

### Prerequisites:
You need a "Scheduled" appointment (not cancelled or completed).

### Step 1: Book a New Appointment

Follow **WORKFLOW 1** to book an appointment again.

### Step 2: Go to Appointments Page

**Click Path:** Navigation → `Appointments`

### Step 3: Find the Appointment

In **"My Appointments"** table, find your recent appointment.

### Step 4: Click Reschedule Button

In the Actions column, click the blue **⟲** button.

A modal dialog opens:

```
┌──────────────────────────────────┐
│  Reschedule Appointment          │
│  Rescheduling for: Max           │
│                                  │
│ Doctor:                          │
│ [Select a Doctor ▼]              │
│                                  │
│ Available Slot:                  │
│ [Select a time slot ▼]           │
│                                  │
│ [Cancel]  [Save Changes]         │
└──────────────────────────────────┘
```

### Step 5: Change Doctor (Optional)

Click the Doctor dropdown.

Select a **different doctor** (e.g., Dr. Johnson instead of Dr. Smith).

**WAIT 2 seconds** - slots update for the new doctor.

### Step 6: Select New Slot

Click the **"Available Slot"** dropdown.

You'll see different times:
```
Fri, Nov 21 @ 09:00
Fri, Nov 21 @ 14:00
Sat, Nov 22 @ 09:00
...
```

Select a **different time** (not the original time).

### Step 7: Save Changes

Click the blue **"Save Changes"** button.

Modal closes.

### Step 8: Verify Rescheduling

In the **My Appointments** table:
- Date/Time should be updated to new slot
- Doctor name might be updated (if you changed it)

**At bottom right:** Green message:
```
✓ Appointment rescheduled successfully!
```

---

## ✅ WORKFLOW 5: Browse Doctors

### Step 1: Click Doctors

**Click Path:** Navigation → `Doctors`

### Step 2: View Doctor List

You'll see doctor cards like:

```
┌──────────────────────────────┐
│  Dr. Smith                   │
│  ⭐⭐⭐⭐⭐ (5/5)             │
│  General Practice            │
│  Experience: 10 years        │
│                              │
│  Experienced veterinarian    │
│  specializing in small pets. │
│                              │
│ [Book Appointment]  [View]  │
└──────────────────────────────┘
```

### Step 3: View Doctor Details (Optional)

Click **"View"** button.

A modal shows full doctor information:
```
┌──────────────────────────────┐
│  Dr. Smith                   │
│  (Full doctor image)         │
│                              │
│ Specialization: General...  │
│ Rating: ⭐⭐⭐⭐⭐ (5.0)       │
│ Experience: 10 years         │
│                              │
│ Bio: Experienced vet...      │
│ Contact: dr.smith@clinic.com │
│                              │
│ [Book Appointment]           │
└──────────────────────────────┘
```

### Step 4: Book from Doctor Page (Optional)

Click **"Book Appointment"** in the modal.

You'll be taken to Appointments page with this doctor **pre-selected**.

---

## ✅ WORKFLOW 6: Browse Services

### Step 1: Click Services

**Click Path:** Navigation → `Services`

### Step 2: View Services

You'll see service cards:

```
┌──────────────────────────────┐
│ 💉 VACCINATION               │
│                              │
│ Preventive care including    │
│ annual shots and boosters    │
│ for all pet types.           │
│                              │
│ Cost: $35.00                 │
│ Category: Vaccination        │
│                              │
│ [Book Now]                   │
└──────────────────────────────┘

┌──────────────────────────────┐
│ 🦷 DENTAL CARE               │
│                              │
│ Professional cleaning and    │
│ oral health assessment.      │
│                              │
│ Cost: $75.00                 │
│ Category: Dental             │
│                              │
│ [Book Now]                   │
└──────────────────────────────┘
```

### Step 3: Book Service

Click **"Book Now"** on any service.

You'll go to Appointments page with that service **pre-selected**.

---

## ✅ WORKFLOW 7: View My Pets

### Step 1: Click My Pets

**Click Path:** Navigation → `My Pets`

### Step 2: View Pet List

You'll see your pets created from appointments:

```
┌──────────────────────────────┐
│ [Pet Photo]                  │
│ Max                          │
│ Golden Retriever             │
│ Age: 4, Male                 │
│                              │
│ Vaccination: Up to date ✓    │
│ Last Visit: Nov 12, 2025     │
│                              │
│ [View Details] [Edit]        │
└──────────────────────────────┘
```

### Step 3: View Pet Details (Optional)

Click **"View Details"**.

You'll see:
- Full pet information
- Upcoming appointments
- Medical history
- Vaccination records

---

## ✅ WORKFLOW 8: View Payments

### Step 1: Click Payments

**Click Path:** Navigation → `Payments`

### Step 2: View Payment List

You'll see a table:

```
┌─────────┬─────────┬─────────────────┬──────┬─────────┐
│ Pet     │ Owner   │ Service         │ Amt  │ Status  │
├─────────┼─────────┼─────────────────┼──────┼─────────┤
│ Max     │ John    │ Checkup         │ $50  │ Pending │
│ Buddy   │ Sarah   │ Vaccination     │ $35  │ Paid    │
└─────────┴─────────┴─────────────────┴──────┴─────────┘
```

### Step 3: View Payment Details (Optional)

Click on any row.

Full payment details popup shows:
```
Appointment ID: 15
Pet: Max
Owner: John Smith
Service: Checkup
Amount: $50.00
Status: Pending
Date: Nov 21, 2025 09:00
```

---

## 🌙 WORKFLOW 9: Toggle Dark Mode

### Step 1: Look for Theme Toggle

In the **top right corner**, look for a **moon/sun icon** (🌙/☀️).

### Step 2: Click the Icon

Click the icon.

### Step 3: Observe Changes

The entire site changes:

**Light Mode → Dark Mode:**
- Background: White → Dark Gray/Black
- Text: Black → Light Gray/White
- Cards: Light → Dark
- All text remains readable

### Step 4: Verify Persistence

Refresh the page (F5).

**The theme should remain** (it's saved in your browser).

---

## 🔍 WORKFLOW 10: Check for Errors

### Step 1: Open Developer Tools

Press **F12** on your keyboard.

A panel opens at the bottom of the browser.

### Step 2: Go to Console Tab

Click the **"Console"** tab.

### Step 3: Look for Errors

You should see **NO red error messages**.

It's normal to see:
- ℹ️ Blue info messages
- ⚠️ Yellow warnings
- Only ❌ Red errors are problems

### Step 4: Check Network Calls

Click the **"Network"** tab.

**Perform an action** (e.g., book an appointment).

You should see API calls like:

```
POST /appointments     201  (green - success)
GET  /notifications    200  (green - success)
PATCH /appointments/1  200  (green - success)
```

If you see:
```
POST /appointments     500  (red - error!)
GET  /appointments     404  (red - not found!)
```

There's a problem that needs fixing.

---

## 🧪 WORKFLOW 11: Run Automated Test

### Step 1: Open New Terminal

Open a new PowerShell/Terminal window (keep the server running in the first one).

### Step 2: Navigate to Project

```powershell
cd D:\study\Assignment\DBMS\petcare - Copy
```

### Step 3: Run E2E Test

```powershell
npm run test:e2e
```

### Step 4: Watch the Test

You'll see:

```
🧪 Starting E2E Integration Test...

📋 Step 1: Checking slot 211 initial status...
   Slot 211 before booking: isBooked = false
   ✓ Slot is correctly unmarked

📅 Step 2: Creating appointment...
   Status: 201
   ✓ Appointment created with ID: 25

🔒 Step 3: Verifying slot is marked as booked...
   Slot 211 after booking: isBooked = true
   ✓ Slot is correctly marked as booked

🔔 Step 4: Checking for appointment notification...
   Appointment notification exists: true
   ✓ Notification: "New appointment scheduled (id=25)"

❌ Step 5: Cancelling appointment 25...
   Status: 200
   ✓ Appointment cancelled

🔓 Step 6: Verifying slot is unmarked after cancellation...
   Slot 211 after cancellation: isBooked = false
   ✓ Slot is correctly unmarked

🔔 Step 7: Checking for cancellation notification...
   Cancellation notification exists: true
   ✓ Notification: "Appointment (id=25) was cancelled"

✅ All tests passed!
```

### Step 5: Interpret Results

**All Green Checkmarks (✅):**
- System is working perfectly! 🎉

**Any Red X (❌):**
- There's an issue to fix
- Check server logs and database

---

## 🎯 Quick Checklist - Complete These Workflows

Print this and check off:

- [ ] Workflow 1: Book Appointment
- [ ] Workflow 2: Check Notifications
- [ ] Workflow 3: Cancel Appointment
- [ ] Workflow 4: Reschedule Appointment
- [ ] Workflow 5: Browse Doctors
- [ ] Workflow 6: Browse Services
- [ ] Workflow 7: View My Pets
- [ ] Workflow 8: View Payments
- [ ] Workflow 9: Toggle Dark Mode
- [ ] Workflow 10: Check for Errors
- [ ] Workflow 11: Run Automated Test

If all are checked ✅, your PetCare system is **WORKING PERFECTLY**! 🚀

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Page won't load | Check server running: `npm run dev:all` |
| Booking fails | Check database: `npm run migrate` |
| No notifications | Refresh page (polls every 30 sec) |
| Slots not updating | Refresh browser (F5) |
| Dark mode not working | Clear browser cache |
| E2E test fails | Check MySQL running & database exists |

---

**You're all set! Follow the workflows above to test every feature. 🎉**
