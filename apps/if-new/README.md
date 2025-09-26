```
app/                               # Next.js App Router routes
│
├── 404/page.tsx                   # Custom 404 page
├── 500/page.tsx                   # Server error page
├── page.tsx                       # Homepage
│
├── all-collections/page.tsx
├── all-locations/page.tsx
├── all-property/page.tsx
├── booking-confirmed/page.tsx
├── collections/[collection]/page.tsx
├── contact-us/page.tsx
├── my-bookings/page.tsx
├── my-enquiries/page.tsx
├── my-profile/page.tsx
├── my-properties/page.tsx
├── partner-with-us/page.tsx
├── payment/page.tsx
├── register-event/page.tsx
├── search/page.tsx
├── shortlisted-properties/page.tsx
│
├── [cmsSlug]/page.tsx             # CMS pages (/about-us, etc.)
├── [state]/[city]/[area]/page.tsx # Location listing pages
└── [city]/[area]/[property].html/page.tsx  # Property detail pages

components/                        # Pure UI components (buttons, cards, etc.)
  ├── common/                      # Shared UI (headers, footers, modals, etc.)
  ├── booking/                     # Booking-related UI
  ├── property/                    # Property-related UI
  └── cms/                         # CMS-specific UI

containers/                        # Page-level containers (smart components)
  ├── HomeContainer.tsx
  ├── BookingContainer.tsx
  ├── ProfileContainer.tsx
  └── ...

hooks/                             # All custom hooks in one place
  ├── useAuth.ts
  ├── useBooking.ts
  ├── useProperty.ts
  └── ...

services/                          # API calls, backend communication
  ├── authServices.ts
  ├── bookingServices.ts
  ├── cmsServices.ts
  ├── locationsServices.ts
  ├── propertiesServices.ts
  ├── settingsServices.ts
  └── ...

state/                             # Global state (Redux/Zustand/Context)
  ├── store.ts
  ├── bookingSlice.ts
  ├── userSlice.ts
  └── ...

lib/                               # Utilities (formatters, validators, constants)
  ├── apiClient.ts
  ├── dateUtils.ts
  ├── formatters.ts
  ├── validators.ts
  └── constants.ts

types/                             # TypeScript interfaces & types
  ├── booking.d.ts
  ├── property.d.ts
  ├── user.d.ts
  └── index.d.ts

public/                            # Static assets (images, icons, fonts)
styles/                            # Global styles (Tailwind, SCSS, etc.)

```