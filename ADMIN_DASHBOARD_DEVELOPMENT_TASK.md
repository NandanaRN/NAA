# Natyakshetra Arts Academy
## Admin Dashboard – Development Requirements

**Repository:** `NandanaRN/NAA`  
**Project:** Secure Admin Dashboard and Dynamic Website Integration  
**Technology:** React, TypeScript, Tailwind CSS, Supabase

## 1. Project Objective

Develop a secure Admin Dashboard for the existing Natyakshetra Arts Academy website.

The dashboard will allow authorized administrators and the Academy Founder to manage website content, events and registrations without directly modifying the source code.

The dashboard must be integrated with the existing website using Supabase.

**Required routes:**
- `/login` – Admin login.
- `/admin` – Protected Admin Dashboard.

All managed information must be stored in Supabase and reflected on the corresponding public website sections.

## 2. Existing Website Preservation

The existing public website is already developed. Its current design and functionality must remain unchanged.

**Do not modify:**
- Existing page layouts or section arrangements.
- Colours, fonts, typography or spacing.
- Backgrounds, animations or visual effects.
- Navigation, existing interactions or content.
- Existing images or visual presentation.

The Admin Dashboard must use the same visual identity as the existing website.

- Reuse existing styles and components wherever possible.
- Follow the existing colour palette and typography.
- Maintain consistency with existing buttons, cards and other components.
- Do not introduce an unrelated design system.

The dashboard can have its own administrative navigation, forms, tables and sections.

**No UI/UX design or redesign work is required. The responsibility is strictly technical implementation using the existing website's styles and components.**

## 3. Authentication and Access Control

Implement authentication using Supabase.

### Login requirements
- Create a functional `/login` page.
- Protect the `/admin` route.
- Redirect unauthenticated users to `/login`.
- Allow access only to pre-authorized Admin and Academy Founder accounts.
- Disable public sign-up.
- Do not allow visitors or students to create accounts.
- Provide Logout and Change Password functionality.

Admin accounts must be created through a trusted administrative process.

### Mandatory password change every 180 days

Implement password rotation with the following requirements:

1. Maintain a `password_last_changed` field for each authorized admin.
2. Check the password age during authentication and dashboard access.
3. If 180 days have passed, block access to dashboard functionality.
4. Display a mandatory, non-dismissible password-change screen.
5. Allow access only after a successful password change.
6. Update `password_last_changed` after the change.

Enforce this requirement through trusted backend logic, not only frontend checks.

### Security requirements
- Enable Supabase Row Level Security (RLS).
- Restrict database access to authorized accounts.
- Prevent unauthorized read, insert, update and delete operations.
- Protect private registration information.
- Keep payment screenshots private.
- Never expose service-role keys or other secrets in frontend code.
- Validate permissions on the backend/database.

## 4. Admin Dashboard Modules

Implement the following five modules.

### 4.1 Art Forms Manager

**Connected public section:** Art Forms

**Admin functionality:**
- Add, edit and delete art forms.
- Upload and replace cover images.
- Update descriptions.
- Change display order.
- Activate or deactivate art forms.

**Required fields:**
- Name
- Description
- Cover Image
- Display Order
- Active/Inactive Status

**Public website integration:**
- Fetch active art forms from Supabase.
- Display them in the existing Art Forms section.
- Preserve the existing layout and carousel/horizontal scrolling functionality.
- Reflect updates automatically.

### 4.2 Our Journey Manager

**Connected public section:** Our Journey

This module must contain two subsections.

**A. Productions & Milestones**

Admin functionality:
- Add, edit and delete entries.
- Upload production photographs and posters.
- Update dates and captions.
- Change display order.

Required fields:
- Title
- Date/Year
- Image/Poster
- Optional Caption
- Display Order

Public integration:
- Connect to the existing Productions & Milestones section.
- Display saved information dynamically.
- Preserve the existing gallery/grid layout.

**B. Stages & Presentations**

Admin functionality:
- Add, edit and delete entries.
- Update venue and event information.
- Add Instagram post/reel URLs.

Required fields:
- Venue/Event Name
- City
- Date
- Instagram Post/Reel URL

Public integration:
- Connect to the existing Stages & Presentations section.
- Display entries dynamically.
- Include a clickable **View Proof on Instagram** link.
- Open Instagram links in a new tab.
- Preserve the existing presentation.

### 4.3 Our Team Manager

**Connected public section:** Our Team

Admin functionality:
- Add, edit and delete team members.
- Upload and replace profile photos.
- Update roles and biographies.
- Change display order.
- Activate or deactivate members.

Required fields:
- Name
- Role/Designation
- Short Bio
- Profile Photo
- Display Order
- Active/Inactive Status

Public integration:
- Fetch active team members from Supabase.
- Display them in the existing Our Team section.
- Preserve the current layout.
- Reflect updates automatically.

### 4.4 News & Updates Manager

**Connected public section:** News & Updates

Admin functionality:
- Create announcements.
- Upload performance posters and flyers.
- Publish workshop information.
- Add achievements.
- Edit and delete posts.
- Pin important posts.
- Save posts as drafts.
- Publish or unpublish posts.

Required fields:
- Poster/Flyer Image
- Headline
- Date
- Category
- Description
- Optional Action Button Label
- Optional Action Button Link
- Pin to Top
- Published/Draft Status

**Categories:**
- Upcoming Performance
- Announcement
- Workshop
- Achievement

Public integration:
- Display published posts only.
- Display pinned posts first.
- Sort other posts by newest date.
- Support category filtering.
- Support click-to-zoom poster lightbox functionality.
- Display optional action buttons when configured.

Preserve the existing News & Updates design.

### 4.5 Event Registrations

Implement a complete event registration and payment verification system.

#### A. Admin registration settings

Provide the following configurable settings:

- Registration Open/Closed toggle.
- Event Name.
- Registration Fee (INR).
- Academy UPI ID.
- GPay QR Code image upload.
- Academy Manager WhatsApp Number.

When registrations are closed, disable the public registration flow and display an appropriate message.

The registration restriction must also be enforced on the backend.

#### B. Admin registration management

Create a filterable registration table.

Display:
- Participant Name
- Age/Category
- Phone Number
- Email
- Event/Program
- UTR Number
- Payment Screenshot
- Registration Date
- Verification Status

**Verification statuses:**
- Pending Verification
- Verified
- Rejected

Admin functionality:
- View participant information.
- Inspect payment screenshots.
- Review UTR numbers.
- Update verification status.
- Search and filter registrations.
- Export registration data to CSV.

Only authorized administrators must be able to access private registration records and payment screenshots.

#### C. Public registration flow

Implement the following four-step process.

**Step 1 – Participant Details**

Collect:
- Full Name
- Age/Category
- Phone Number
- Email
- Event/Program Selection

Validate all required fields.

**Step 2 – GPay Payment**

Display:
- Registration Fee
- Academy UPI ID
- GPay QR Code

Provide:
- UPI deep-link payment button for mobile.
- Scannable QR code for desktop.
- Clear payment instructions.

Participants must be able to complete payment through GPay and return to the website.

Use the UPI ID and fee configured in the Admin Dashboard.

**Step 3 – Payment Verification Details**

Collect:
- 12-digit UPI Transaction ID (UTR).
- GPay payment screenshot.

Display an image preview before submission.

**Step 4 – Save Registration and WhatsApp Notification**

After submission:

1. Save participant information in Supabase.
2. Save the UTR number.
3. Upload the payment screenshot.
4. Set the initial status to `Pending Verification`.
5. Generate a pre-filled WhatsApp message.
6. Open WhatsApp to notify the Academy Manager.

WhatsApp URL format:

`https://wa.me/<manager_number>?text=<encoded_message>`

The message must include participant details, event information, UTR and a secure reference to the payment screenshot.

**Payment security requirements:**
- Store payment screenshots in private Supabase Storage.
- Only authorized administrators can access screenshots.
- Do not automatically mark payments as verified.
- Payment verification must be manual.
- Save the registration successfully before opening WhatsApp.
- If WhatsApp fails to open, the registration must remain saved.
- Never expose private payment screenshot URLs publicly.

## 5. Image Upload and Storage

Implement image uploads for all relevant modules.

Requirements:
- Upload images through the Admin Dashboard.
- Display image previews before saving.
- Automatically compress images.
- Validate file formats and sizes.
- Store images in Supabase Storage.
- Save image references in the database.
- Support replacing and deleting images.
- Ensure images display correctly on the public website.

Use appropriate separate storage permissions for public website images and private payment screenshots.

## 6. Database and Backend Integration

Use the existing Supabase configuration.

Inspect the existing schema before creating or modifying tables.

Required database structures:

1. Admin authorization and password metadata.
2. Art Forms.
3. Productions & Milestones.
4. Stages & Presentations.
5. Team Members.
6. News & Updates.
7. Registration Settings.
8. Event Registrations.

Implementation requirements:
- Use persistent database storage.
- Configure Supabase authentication.
- Implement RLS policies.
- Configure Storage buckets and access policies.
- Use stable record IDs.
- Maintain `created_at` and `updated_at` timestamps.
- Separate public content from private information.
- Use trusted backend functions for privileged operations.

Avoid duplicating existing tables or functionality unnecessarily.

## 7. Dynamic Website Integration

Every Admin Dashboard module must connect to its corresponding public website section.

| Admin Module | Public Website Section |
|---|---|
| Art Forms Manager | Art Forms |
| Productions & Milestones | Our Journey – Productions & Milestones |
| Stages & Presentations | Our Journey – Stages & Presentations |
| Our Team Manager | Our Team |
| News & Updates Manager | News & Updates |
| Event Registrations | Public Registration |

Expected behaviour:
- Adding an art form updates the Art Forms section.
- Editing a production updates Our Journey.
- Updating team information updates Our Team.
- Publishing news updates News & Updates.
- Changing registration settings updates the registration page.

Use Supabase queries with realtime synchronization or reliable automatic data refetching.

All changes must appear immediately or through reliable automatic synchronization.

**Routine content updates must not require source-code changes or website redeployment.**

Once connected, managed sections must fetch their content from Supabase rather than relying on hard-coded content arrays.

## 8. General Functional Requirements

Implement the following across the dashboard:

- Form validation.
- Image previews and compression.
- Confirmation before deleting records.
- Success and error notifications.
- Loading indicators.
- Error handling.
- Empty states.
- Prevention of duplicate submissions.
- Responsive functionality on desktop, tablet and mobile.

These are technical implementation requirements. No new UI/UX design work is required.

## 9. Existing Repository Review

Before development, inspect the existing GitHub repository and understand its current implementation.

Important files:

```text
src/App.tsx
src/components/
src/components/AdminPanel.tsx
src/components/Blogs.tsx
src/lib/api.ts
src/lib/supabase.ts
supabase/schema.sql
server/server.js
DEPLOYMENT.md
.env.example
```

The repository README mentions that `AdminPanel.tsx` and `Blogs.tsx` already exist but are not mounted in the main application.

Inspect these components and reuse or extend their functionality wherever appropriate.

Do not rebuild existing functionality unnecessarily. Verify the actual implementation before relying on existing components.

## 10. Testing and Verification

Complete the following checks before deployment.

### Authentication and Security
- [ ] Admin login works.
- [ ] `/admin` is protected.
- [ ] Unauthorized users cannot access the dashboard.
- [ ] Public sign-up is disabled.
- [ ] Admin and Founder permissions work.
- [ ] 180-day password rotation works.
- [ ] Manual password changes work.
- [ ] Logout works.
- [ ] RLS policies prevent unauthorized access.
- [ ] Payment screenshots remain private.
- [ ] No secrets are exposed in frontend code.

### Art Forms
- [ ] Add, edit and delete operations work.
- [ ] Active/inactive controls work.
- [ ] Display order works.
- [ ] Public section updates correctly.

### Our Journey
- [ ] Productions can be added, edited and deleted.
- [ ] Stage entries can be added, edited and deleted.
- [ ] Instagram links work.
- [ ] Both public sections update correctly.

### Our Team
- [ ] Team members can be added and edited.
- [ ] Photos and biographies update correctly.
- [ ] Reordering and deactivation work.
- [ ] Public section updates correctly.

### News & Updates
- [ ] Posts can be created and edited.
- [ ] Draft and published statuses work.
- [ ] Pin-to-top works.
- [ ] Category filtering works.
- [ ] Poster lightbox works.
- [ ] Public section displays the correct posts.

### Event Registrations
- [ ] Registration open/closed controls work.
- [ ] UPI details and QR code display correctly.
- [ ] Four-step registration works.
- [ ] UTR and payment screenshots are saved.
- [ ] New registrations start as Pending Verification.
- [ ] Manual verification works.
- [ ] CSV export works.
- [ ] WhatsApp notification works.
- [ ] Payment information remains protected.

### Existing Website Preservation
- [ ] Existing public website design remains unchanged.
- [ ] Existing website functionality continues to work.
- [ ] Admin Dashboard uses existing website styles.
- [ ] Dynamic updates work correctly.
- [ ] Desktop and mobile functionality are tested.

## 11. Expected Deliverables

Upon completion, provide:

1. Functional `/login` page.
2. Protected `/admin` dashboard.
3. All five functional management modules.
4. Supabase database tables and migrations.
5. Authentication and RLS policies.
6. Supabase Storage configuration.
7. Dynamic integration with all public sections.
8. Functional event registration and verification system.
9. Updated deployment documentation.
10. Updated source code pushed to the existing GitHub repository.
11. Testing report.
12. List of any remaining issues or manual configuration requirements.

A module is not complete if it is only a static frontend component or demonstration. It must be connected to persistent data and tested.

## 12. Recommended Development Sequence

| Phase | Work |
|---|---|
| 1 | Review existing codebase and Supabase configuration |
| 2 | Implement database structures, authentication and security |
| 3 | Implement login, protected routes and Admin Dashboard |
| 4 | Implement Art Forms, Our Journey, Our Team and News & Updates |
| 5 | Connect all management modules to the existing public website |
| 6 | Implement event registration and payment verification |
| 7 | Test all functionality and complete deployment |

## Final Acceptance Criteria

The project will be considered complete when:

- The existing public website looks and functions exactly as it did before.
- A secure Admin Dashboard is available to authorized administrators.
- All five modules work correctly.
- All managed content is stored in Supabase.
- Changes are automatically reflected on the public website.
- Event registrations and manual payment verification work correctly.
- Private information and payment evidence are protected.
- All features have been tested.

**The scope of this task is technical development only. Preserve the existing website, reuse its styles and focus on implementation, database integration, security, functionality and testing.**
