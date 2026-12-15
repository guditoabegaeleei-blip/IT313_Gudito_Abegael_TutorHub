
-- ==========================================
-- TUTORHUB DATABASE SCHEMA
-- IT313 Mobile Programming
-- ==========================================


-- ==========================================
-- 1. TUTORING SESSIONS TABLE
-- ==========================================

create table sessions (
  id bigint generated always as identity primary key,
  subject text not null,
  tutor text not null,
  category text not null,
  description text not null,
  day text not null,
  start_time text not null,
  end_time text not null,
  room text not null,
  lat double precision not null,
  lng double precision not null,
  seats int not null,
  color text not null
);

alter table sessions enable row level security;

create policy "Anyone can read sessions"
on sessions
for select
to anon, authenticated
using (true);


-- ==========================================
-- 2. BOOKINGS TABLE
-- ==========================================

create table bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users(id),
  session_id bigint not null references sessions(id),
  student_id text not null,
  topic text not null,
  checked_in boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

alter table bookings enable row level security;


-- ==========================================
-- 3. BOOKING ROW LEVEL SECURITY POLICIES
-- ==========================================

-- Users can read only their own bookings
create policy "Users can read own bookings"
on bookings
for select
to authenticated
using (auth.uid() = user_id);


-- Users can insert bookings under their own account
create policy "Users can insert own bookings"
on bookings
for insert
to authenticated
with check (auth.uid() = user_id);


-- Users can update only their own bookings
create policy "Users can update own bookings"
on bookings
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


-- Users can delete only their own bookings
create policy "Users can delete own bookings"
on bookings
for delete
to authenticated
using (auth.uid() = user_id);


-- ==========================================
-- 4. STARTER TUTORING SESSIONS
-- ==========================================

insert into sessions (
  subject,
  tutor,
  category,
  description,
  day,
  start_time,
  end_time,
  room,
  lat,
  lng,
  seats,
  color
)
values
(
  'React Native Basics',
  'John Smith',
  'Programming',
  'Learn the fundamentals of React Native mobile application development.',
  'Mon',
  '09:00',
  '10:00',
  'Room 101',
  8.4850,
  124.6560,
  10,
  '#641F35'
),
(
  'JavaScript Essentials',
  'Mary Johnson',
  'Programming',
  'Understand JavaScript fundamentals, variables, functions, and arrays.',
  'Mon',
  '10:00',
  '11:00',
  'Room 102',
  8.4850,
  124.6560,
  10,
  '#191747'
),
(
  'Database Management',
  'Robert Garcia',
  'Programming',
  'Explore relational databases, SQL queries, and database design.',
  'Tue',
  '09:00',
  '10:00',
  'Room 103',
  8.4850,
  124.6560,
  8,
  '#641F35'
),
(
  'College Algebra',
  'Sarah Lee',
  'Math',
  'Practice algebraic expressions, equations, and problem solving.',
  'Wed',
  '10:00',
  '11:00',
  'Room 104',
  8.4850,
  124.6560,
  12,
  '#191747'
),
(
  'General Physics',
  'Michael Brown',
  'Science',
  'Review basic physics concepts through guided exercises.',
  'Thu',
  '13:00',
  '14:00',
  'Room 105',
  8.4850,
  124.6560,
  10,
  '#641F35'
),
(
  'English Communication',
  'Emily Davis',
  'Languages',
  'Improve English communication and academic writing skills.',
  'Fri',
  '09:00',
  '10:00',
  'Room 106',
  8.4850,
  124.6560,
  10,
  '#191747'
),
(
  'Python Programming',
  'David Wilson',
  'Programming',
  'Learn Python syntax, basic programming concepts, and practical coding.',
  'Sat',
  '10:00',
  '11:00',
  'Room 107',
  8.4850,
  124.6560,
  8,
  '#641F35'
),
(
  'Business Mathematics',
  'Jessica Taylor',
  'Business',
  'Understand basic business calculations and financial mathematics.',
  'Sat',
  '13:00',
  '14:00',
  'Room 108',
  8.4850,
  124.6560,
  10,
  '#191747'
);
