# Nanu Coding Assessment

Mobile app built with React Native and Supabase that has the following flow and functionality:

* Two user types: `Patient` and `Expert`

* `Patients` can do/view the following things

    - **Settings page**: Interact with a nested checkbox tree with the following behavior
        
        - Toggling a parent updates all its descendants
        - Toggling a child updates the parent:

            - If all children are checked, the parent is checked
            - If any child is unchecked, the parent is unchecked

        - Collapsible branches that allow nodes to be expanded/collapsed

    - **Calendar page**: Enter logs for each day on the calendar

* `Experts` can do/view the following things

    - **Client dashboard**: View a list of all patients and their settings tree. 

## Project overview

Here is a brief rundown of the main directories and files in this repository

```bash
.
├── components/                     # UI components/pieces
│   ├── Navbar.tsx                  # App header at top of screen
│   └── NestedCheckboxTree.tsx      # Renders hierarchical list of checkboxes
│
├── contexts/                       # Managing global state
│   └── AuthContext.tsx             # Provides authentication state to entire app
│
├── lib/                            # Libraries / service integrations
│   └── supabase.ts                 # Initializes supabase client for db operations
│
├── navigation/                     # Mangages/renders screens (or "pages")
│   ├── AuthStack.tsx               # Groups authentication-related screens
│   ├── ExpertStack.tsx             # Groups screens for Expert users
│   └── PatientStack.tsx            # Groups screens for Patient users
│
├── screens/                        # Full page views in the app (basically pages)
│   ├── Calendar.tsx                # Screen displaying calendar
│   ├── ClientsDashboard.tsx        # Screen showing all clients and settings
│   ├── Settings.tsx                # Nested checkboxes (settings) for the user
│   ├── SignIn.tsx                  # Login Screen
│   └── SignUp.tsx                  # Create account screen
│
├── util/                           # Helper functions for common operations
│   └── checklistUtils.ts           # Functions+constants for checkbox-related logic
│
├── App.tsx                         # Renders appropriate navigator based on auth status
└── database_schema.sql             # SQL commands ran in supabase SQL editor
```

## App Demo

View screenshots of the app in the `demo_screenshots/` directory
