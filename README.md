# TutorHub

**GitHub Repository:** [IT313_Gudito_Abegael_TutorHub](https://github.com/guditoabegaeleei-blip/IT313_Gudito_Abegael_TutorHub)

TutorHub is a mobile application I developed using React Native and Expo. I made this app to help students find tutoring sessions, book their preferred schedules, and manage their bookings. It also includes check-in, reminders, and profile management.

## Project Information

- **Project Name:** TutorHub
- **Course:** IT313 - Mobile Programming
- **Section:** IT3R2
- **Platform:** Android
- **Framework:** React Native and Expo
- **Programming Language:** TypeScript
- **Backend:** Supabase
- **Navigation:** React Navigation
- **State Management:** Zustand and TanStack React Query
- **Local Storage:** AsyncStorage

## Features

### 1. Login and Registration
- Students can create an account and log in.
- The app checks the required input fields.
- Supabase is used for authentication.
- The login session is maintained when the app is reopened.
- Students can log out of their accounts.

### 2. Tutoring Sessions
- View available tutoring sessions.
- Check the subject, tutor, schedule, and location.
- Search for a specific session.
- Filter sessions by category.
- View more information before booking.

### 3. Booking
- Book a tutoring session.
- View personal bookings.
- Cancel an existing booking.
- Prevent duplicate bookings.
- Show a warning when another booking has an overlapping schedule.
- Allow students to continue using the Book Anyway option.

### 4. Location-Based Check-in
- The app asks for location permission.
- It checks the distance between the student's current location and the tutoring location.
- Students can check in only when they are within 200 meters of the tutoring location.

### 5. Reminders and Notifications
- Set reminders for booked sessions.
- Enable or disable reminders.
- Receive local notifications for scheduled sessions.

### 6. Profile
- View student information.
- Choose a profile picture from the gallery.
- Take a profile picture using the camera.
- Manage profile preferences.

### 7. Account Security
- Supabase is used to manage user authentication.
- Row Level Security (RLS) protects booking records.
- Students can only access their own bookings.
- Booking data is separated using the authenticated user's ID in the React Query cache.

## Project Structure

The project is organized into different folders to separate screens, components, services, navigation, and application logic.

```text
TutorHub/
├── assets/
├── screenshots/
│   ├── login.jpg
│   ├── home.jpg
│   ├── session-details.jpg
│   ├── book-session.jpg
│   ├── my-bookings.jpg
│   └── profile.jpg
├── src/
│   ├── __tests__/
│   ├── components/
│   │   ├── ErrorBoundary.tsx
│   │   └── SessionCard.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── data/
│   │   └── session.ts
│   ├── hooks/
│   │   ├── useBookings.ts
│   │   └── useSessions.ts
│   ├── navigation/
│   │   ├── AppTabs.tsx
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   ├── screens/
│   │   ├── BookSessionScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── MyBookingsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   └── SessionDetailsScreen.tsx
│   ├── services/
│   │   ├── authApi.ts
│   │   ├── bookingsApi.ts
│   │   ├── reminderApi.ts
│   │   ├── sessionsApi.ts
│   │   └── supabase.ts
│   ├── store/
│   │   ├── useAuthStore.ts
│   │   ├── useBookingsStore.ts
│   │   └── useFilterStore.ts
│   ├── types/
│   │   └── tutoring.ts
│   └── utils/
│       ├── distance.ts
│       ├── filterSessions.ts
│       └── hasConflict.ts
├── supabase/
│   └── schema.sql
├── .env.example
├── App.tsx
├── app.json
├── eas.json
├── jest.config.js
├── package.json
└── README.md
```

## Navigation

I used React Navigation to move between the different screens of the app.

### Main Screens

| Screen | Description |
|---|---|
| Login | Student login |
| Register | Create an account |
| MainTabs | Main application screens |
| SessionDetails | View tutoring session details |
| BookSession | Book a tutoring session |

### Bottom Navigation

| Tab | Screen |
|---|---|
| Sessions | HomeScreen |
| MyBookings | MyBookingsScreen |
| Profile | ProfileScreen |

### Screen Parameters

The SessionDetails and BookSession screens receive a `sessionId` parameter.

- `SessionDetails`: `{ sessionId: number }`
- `BookSession`: `{ sessionId: number }`

When a student is not logged in, the app shows the Login and Register screens. After logging in, the student can access the main application screens.

## State Management

I used different ways to manage the data and screen states in TutorHub.

| State | File or Tool | Purpose |
|---|---|---|
| User authentication | `src/context/AuthContext.tsx` | Keeps track of the logged-in user and session |
| Booking data | `src/hooks/useBookings.ts` | Gets and manages bookings from Supabase |
| Booking cache | TanStack React Query | Keeps booking data separated by user |
| Search and category filters | `src/store/useFilterStore.ts` | Stores the selected search and category filters |
| Filter persistence | AsyncStorage | Saves filter preferences |
| Temporary screen data | Individual screen components | Handles screen inputs and interactions |

The booking query uses the user's ID:

`['bookings', user?.id]`

This helps keep the booking data of different accounts separate. The booking query also runs only when a valid user ID is available.

## Booking Conflict Checking

I added a conflict checking feature to prevent students from accidentally booking sessions with overlapping schedules.

The app checks the following:

- Both sessions must have the same day.
- Their time schedules must overlap.
- Sessions with the same session ID are not treated as conflicts.

The condition used in the code is:

`candidateStart < bookedEnd && candidateEnd > bookedStart`

If a conflict is found, the app displays a warning showing the conflicting session. The student can go back or choose Book Anyway to continue.

## Performance and Error Handling

I also added some improvements to make the app work better:

- `React.memo` for the SessionCard component.
- `useCallback` for callback functions.
- `useMemo` for filtered session data.
- ErrorBoundary with a Try Again option.
- Jest and React Native Testing Library for automated testing.

## My Bookings Enhancement (F22)

For my F22 enhancement, I updated the My Bookings screen to organize bookings by day.

### Changes Made

- Changed FlatList to SectionList.
- Grouped bookings from Monday to Saturday.
- Added headers for each day.
- Displayed the number of bookings under each day.
- Kept the existing check-in, reminder, and cancel booking features.

### Testing Done

- Checked if bookings appear under the correct day.
- Tested the check-in feature.
- Tested enabling and disabling reminders.
- Checked if bookings can still be cancelled.

## Database and Security

I used Supabase for storing and managing the application's data.

The project has two main database tables:

### Sessions Table

This table stores the available tutoring sessions, including:

- Subject
- Tutor
- Category
- Description
- Day and schedule
- Room
- Location coordinates
- Available seats

### Bookings Table

This table stores the students' booking information, including:

- User ID
- Session ID
- Student ID
- Topic
- Check-in status
- Date created

### Row Level Security (RLS)

I enabled Row Level Security for the database tables.

The bookings table has four policies:

1. **Users can read own bookings** – students can only view their own bookings.
2. **Users can insert own bookings** – students can only create bookings under their own account.
3. **Users can update own bookings** – students can only update their own bookings.
4. **Users can delete own bookings** – students can only cancel their own bookings.

The sessions table allows users to view available tutoring sessions.

The SQL file is located in:

`supabase/schema.sql`

## Debugging Experience

### Problem: Booking Data Appeared Across Different Accounts

While testing the app using different accounts, I encountered an issue where booking data could appear across accounts.

**Reproduce:** I tested the application using two different student accounts.

**Locate:** I checked the booking query and found that the React Query cache key was not separated by user.

**Explain:** The same cache key was being used for different users, which could cause booking data to be reused.

**Fix:** I updated the query key to include the authenticated user's ID:

`['bookings', user?.id]`

I also made sure that the query only runs when a user is logged in.

After the change, I tested the accounts again to check that their booking data was separated.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/guditoabegaeleei-blip/IT313_Gudito_Abegael_TutorHub.git
```

### 2. Open the Project Folder

```bash
cd IT313_Gudito_Abegael_TutorHub
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Set Up Supabase

Create a `.env` file using the `.env.example` file as a guide.

Add your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace the sample values with your actual Supabase project credentials.

Do not upload your actual `.env` file to GitHub.

### 5. Run the Application

```bash
npx expo start
```

Open the app using a supported device or development environment.

## Running the Tests

To run the automated tests:

```bash
npm test -- --runInBand
```

To check for TypeScript errors:

```bash
npx tsc --noEmit
```

## Technologies Used

- React Native
- Expo
- TypeScript
- Supabase
- React Navigation
- Zustand
- TanStack React Query
- AsyncStorage
- Expo Location
- Expo Image Picker
- Expo Notifications
- Jest
- React Native Testing Library

## Application Screenshots

The following screenshots show the main screens and features of TutorHub.

### Login Screen

![Login Screen](screenshots/login.jpg)

### Home / Sessions Screen

![Home Screen](screenshots/home.jpg)

### Session Details

![Session Details](screenshots/session-details.jpg)

### Book Session

![Book Session](screenshots/book-session.jpg)

### My Bookings

![My Bookings](screenshots/my-bookings.jpg)

### Profile

![Profile](screenshots/profile.jpg)

## Demo Account

For the application demonstration, I will use a separate test student account.

- **Student ID:** Add your test student ID.
- **Password:** Use your test account password during the demonstration.

Do not add actual passwords or private credentials to this repository.

## EAS Preview Build

The project is configured for an Android preview APK using EAS Build.

- **EAS Project:** https://expo.dev/accounts/eva0987/projects/tutorhub
- **Preview APK:** https://expo.dev/accounts/eva0987/projects/tutorhub/builds/f71032f3-885b-4b43-9635-cfdfd5c712fa

The preview build is configured in `eas.json`.

## Project Purpose

I created TutorHub to make it easier for students to find tutoring sessions and manage their schedules. Through this project, I was also able to apply what I learned about mobile application development, authentication, database management, navigation, and state management.