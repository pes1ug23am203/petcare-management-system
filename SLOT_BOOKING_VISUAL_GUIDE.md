# 🎯 Slot Booking UI - Visual Guide

## The Cross Mark (⊗) Explanation

### What You'll See

**Available Slot:**
```
┌────────────────────┐
│ ○ 09:00 AM        │
│                    │
│ (Can click here)   │
└────────────────────┘
```

**Booked Slot:**
```
┌────────────────────┐
│ ⊗ 14:00 (Booked)  │
│ (Strikethrough)    │
│ (Cannot click)     │
└────────────────────┘
```

---

## Full Booking Example

### Scenario: Book an appointment and see the changes

#### Step 1: Initial Slot Selection

```
Doctor Selected: Dr. Smith
Loading slots...

Available Slots for Dr. Smith:

Friday, Nov 21
┌─────────────────────────┐
│ ○ 09:00 AM             │ ← Available
│ ○ 14:00 PM             │ ← Available
│ ○ 16:00 PM             │ ← Available
└─────────────────────────┘

Saturday, Nov 22
┌─────────────────────────┐
│ ○ 09:00 AM             │ ← Available
│ ○ 14:00 PM             │ ← Available
│ ○ 18:00 PM             │ ← Available
└─────────────────────────┘
```

#### Step 2: Select Slot & Book

```
User clicks: ○ 09:00 AM (Friday)

Radio button fills: ◉ 09:00 AM

User clicks: [Book Appointment]

System saves to database:
- Pet: Max
- Doctor: Dr. Smith
- Time: Nov 21, 2025 09:00

✓ Success notification appears
Form clears
Page refreshes
```

#### Step 3: Slot Now Shows as Booked

```
Doctor Selected: Dr. Smith (again)
Loading slots...

Available Slots for Dr. Smith:

Friday, Nov 21
┌──────────────────────────────────────┐
│ ⊗ 09:00 (Booked)                     │ ← Just booked!
│   (Strikethrough, red, disabled)      │    Cannot select
│                                       │
│ ○ 14:00 PM                           │ ← Still available
│ ○ 16:00 PM                           │ ← Still available
└──────────────────────────────────────┘

Saturday, Nov 22
┌──────────────────────────────────────┐
│ ○ 09:00 AM                           │ ← Still available
│ ○ 14:00 PM                           │ ← Still available
│ ○ 18:00 PM                           │ ← Still available
└──────────────────────────────────────┘
```

---

## Visual Comparison

### All Slot States Side-by-Side

```
AVAILABLE                    BOOKED
─────────────────────────────────────────

┌──────────────┐          ┌──────────────┐
│ ○ 09:00 AM   │          │ ⊗ 09:00      │
│              │          │ (Booked)     │
│ • Blue bg    │          │              │
│ • Dark text  │          │ • Red bg     │
│ • Clickable  │          │ • Gray text  │
│ • Hover fx   │          │ • Disabled   │
└──────────────┘          │ • Grayed out │
                          └──────────────┘

Radio button:              Cross mark:
  Visible ○                 Visible ⊗
  Enabled                   Disabled
```

---

## Color Coding

### Light Mode
```
Available Slot:
- Background: Light blue
- Text: Dark gray/black
- Border: Light blue
- Radio: ○ (visible)

Booked Slot:
- Background: Light red
- Text: Red (strikethrough)
- Border: Red
- Mark: ⊗ (cross)
```

### Dark Mode
```
Available Slot:
- Background: Dark blue-ish
- Text: Light gray
- Border: Dark blue
- Radio: ○ (visible)

Booked Slot:
- Background: Dark red
- Text: Light red (strikethrough)
- Border: Dark red
- Mark: ⊗ (cross)
```

---

## Interaction States

### Available Slot - Normal State
```
┌────────────────────┐
│ ○ 09:00 AM        │
└────────────────────┘
```

### Available Slot - Hover (Mouse Over)
```
┌────────────────────┐
│ ○ 09:00 AM        │ ← Background lightens
│ (cursor changes)   │    Cursor shows pointer
└────────────────────┘
```

### Available Slot - Selected
```
┌────────────────────┐
│ ◉ 09:00 AM        │ ← Radio filled in
│                    │
│ [Book Appointment] │ ← Button ready to click
└────────────────────┘
```

### Booked Slot - Always Disabled
```
┌────────────────────┐
│ ⊗ 09:00 (Booked)  │ ← Always grayed out
│ (Cannot click)     │    Cursor shows "not-allowed"
│ (Strikethrough)    │    Cannot be selected
└────────────────────┘
```

---

## Slot Organization

### By Date
```
Slots are grouped by date:

┌─ Fri, Nov 21 ──────────────┐
│ Times for Friday:           │
│ ○ 09:00 AM  ○ 14:00 PM    │
│ ⊗ 16:00 PM (Booked)        │
└────────────────────────────┘

┌─ Sat, Nov 22 ──────────────┐
│ Times for Saturday:         │
│ ○ 09:00 AM  ⊗ 14:00 (Book) │
│ ○ 18:00 PM                 │
└────────────────────────────┘

┌─ Sun, Nov 23 ──────────────┐
│ Times for Sunday:           │
│ ○ 09:00 AM  ○ 14:00 PM    │
│ ○ 16:00 PM  ○ 18:00 PM    │
└────────────────────────────┘
```

### Grid Layout
```
Each date is a box:

┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Fri, Nov 21  │  │ Sat, Nov 22  │  │ Sun, Nov 23  │
├──────────────┤  ├──────────────┤  ├──────────────┤
│ ○ 09:00      │  │ ⊗ 09:00      │  │ ○ 09:00      │
│ ⊗ 14:00      │  │ ○ 14:00      │  │ ○ 14:00      │
│ ○ 16:00      │  │ ⊗ 18:00      │  │ ○ 16:00      │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## How It Works Behind the Scenes

### Data Flow

```
1. User selects Doctor
   ↓
2. API fetches availability slots
   GET /doctors/:id/availability
   ↓
3. Response includes "isBooked" flag for each slot:
   {
     "id": 211,
     "date": "2025-11-21",
     "startTime": "09:00:00",
     "isBooked": false  ← Can select
   }
   {
     "id": 212,
     "date": "2025-11-21",
     "startTime": "14:00:00",
     "isBooked": true   ← Cannot select
   }
   ↓
4. Frontend renders slots:
   - isBooked: false  → ○ (radio button enabled)
   - isBooked: true   → ⊗ (cross mark, disabled)
   ↓
5. User clicks available slot
   ↓
6. Form submits with slotId
   ↓
7. Backend marks slot as booked
   UPDATE doctor_availability SET is_booked = 1
   ↓
8. Next time user loads slots, shows ⊗ 14:00 (Booked)
```

---

## Edge Cases

### What if all slots are booked?

```
Doctor Selected: Dr. Johnson

No available slots for next week.
Please select a different doctor or week.

(Message shown, no slots displayed)
```

### What if slots are loading?

```
Doctor Selected: Dr. Williams

Loading available slots...
(Spinner shown, wait 1-2 seconds)

(Then slots appear)
```

### What if there's an error?

```
Doctor Selected: Dr. Brown

Could not fetch slots for this doctor.
(Error message)

Please try again or select a different doctor.
```

---

## Accessibility

### Keyboard Navigation
```
Tab key: Move between slots
Space/Enter: Select available slot (radio button)
Cannot select disabled (booked) slots
```

### Screen Readers
```
"Radio button, 09:00 AM, available, not selected"
"Radio button, 14:00 PM, disabled, booked"
"Cross mark, 16:00 PM, booked, disabled"
```

### Color Contrast
```
Available: Good contrast (dark on light)
Booked: Good contrast (red on light)
Text always readable in light + dark mode
```

---

## Mobile View

### On Smaller Screens
```
Desktop (4 columns):
┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐
│ Fri  │ │ Sat  │ │ Sun  │ │ Mon  │
└──────┘ └──────┘ └──────┘ └──────┘

Tablet (2 columns):
┌──────────────┐  ┌──────────────┐
│ Fri, Nov 21  │  │ Sat, Nov 22  │
└──────────────┘  └──────────────┘

Mobile (1 column):
┌─────────────────┐
│ Fri, Nov 21     │
│ ○ 09:00         │
│ ⊗ 14:00 (Booked)│
│ ○ 16:00         │
└─────────────────┘
┌─────────────────┐
│ Sat, Nov 22     │
│ ○ 09:00         │
│ ⊗ 14:00 (Booked)│
│ ○ 18:00         │
└─────────────────┘
```

---

## Quick Reference

| State | Visual | Interactive | Meaning |
|-------|--------|-------------|---------|
| Available | ○ | Yes | Can be selected |
| Booked | ⊗ | No | Already taken |
| Selected | ◉ | No | You chose this |
| Loading | ⏳ | No | Fetching slots |
| Error | ❌ | No | Problem loading |

---

**Your booking UI is now crystal clear! 🎉**
