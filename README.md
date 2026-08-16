# KAGE Connect

Build a modern, professional logistics and delivery mobile application called KAGE Logistics.

1. BRAND IDENTITY

App name: KAGE Logistics

Brand positioning:
KAGE is a fast, reliable, technology-driven local delivery and logistics company starting in Lagos, Nigeria, with the ability to expand across Nigeria and eventually internationally.

Brand personality:

Street-smart

Modern

Reliable

Fast

Professional

Technology-driven

Visual style:

Primary background: dark charcoal/near-black (#1A1A1A)

Secondary background: #2B2B2B

Accent: bright/neon green (#39B54A)

Primary text: white

Secondary text: light gray

Buttons: bright green with dark text

Use rounded cards and modern typography

Avoid excessive white backgrounds

Use clean spacing and a premium but practical logistics aesthetic

Main tagline:

FAST. RELIABLE. LOCAL.

Supporting text:

Same-day deliveries across Lagos — documents, parcels, errands and more.

Primary CTA:

ORDER NOW



2. PLATFORM

Build the application so that it can eventually support:

iOS

Android

Web/admin dashboard

Use a scalable architecture.

Use Firebase as the backend where possible, including:

Firebase Authentication

Cloud Firestore

Firebase Storage

Firebase Cloud Messaging/notifications

Structure the code/database so additional features can be added later without rebuilding the entire application.



3. USER TYPES

Create three user roles:

CUSTOMER

Customers can:

Create delivery orders

View delivery status

View order history

Manage their profile

Save addresses

Receive notifications

DRIVER

Drivers can:

Log in

View assigned deliveries

Accept/reject available delivery jobs if enabled

View pickup and destination

Update delivery status

Contact the customer

Mark deliveries as completed

Upload proof of delivery

ADMIN

Administrators can:

View all users

View all drivers

View all delivery orders

Assign drivers

Change order status

View delivery details

Manage users

Manage drivers

View basic business statistics



4. CUSTOMER APP

Create the following screens.

Splash Screen

Display:

KAGE

LOGISTICS

FAST. RELIABLE. LOCAL.

Use the KAGE dark charcoal and neon-green branding.

After a short delay, take the user to onboarding or login.



Onboarding

Create 3 simple onboarding screens.

Screen 1:

Fast Delivery

“Get your parcels and documents delivered quickly and reliably.”

Screen 2:

Track Your Order

“Know the status of your delivery from pickup to destination.”

Screen 3:

Delivery Made Simple

“Book a delivery in a few simple steps.”

Button:

GET STARTED



5. AUTHENTICATION

Create:

Sign up

Login

Forgot password

Logout

Registration fields:

Full name

Phone number

Email

Password

Allow users to select their account type where appropriate.

Customers should default to CUSTOMER.

Driver accounts should require administrator approval.

Store authentication information securely using Firebase Authentication.



6. CUSTOMER HOME SCREEN

Create a clean dashboard.

Header:

“Hello, [Customer Name]”

Subtitle:

“Where are we delivering today?”

Main button:

ORDER A DELIVERY

Add quick-action cards:

New Delivery

Track Delivery

Order History

Saved Addresses

Show the customer’s active delivery if one exists.

Example:

KAGE DELIVERY #KG10245

Status:

PICKUP IN PROGRESS

Display a simple progress indicator:

Order Placed → Driver Assigned → Picked Up → In Transit → Delivered



7. CREATE DELIVERY

Create a multi-step delivery booking process.

Step 1 — Pickup

Fields:

Pickup address

Pickup contact name

Pickup phone number

Allow the customer to use their current location.

Step 2 — Destination

Fields:

Delivery address

Recipient name

Recipient phone number

Allow the customer to use their current location.

Step 3 — Package

Fields:

Package type

Package description

Approximate package size

Special instructions

Package categories:

Document

Small parcel

Medium parcel

Large parcel

Food

Other

Allow the customer to upload an optional package photo.

Step 4 — Delivery Summary

Display:

Pickup address

Destination

Package type

Recipient

Estimated delivery time

Estimated delivery fee

For the first version, create a configurable delivery pricing system that administrators can modify later.

Do NOT hard-code prices permanently.

Add a placeholder pricing calculation based on distance and/or package category.

Button:

CONFIRM DELIVERY



8. ORDER CONFIRMATION

After confirmation, generate a unique order ID.

Example:

KG10245

Display:

“Your delivery has been placed.”

Show:

Order ID

Pickup location

Destination

Package

Estimated fee

Current status

Button:

TRACK DELIVERY



9. ORDER TRACKING

Create a tracking screen.

Display:

KAGE DELIVERY #KG10245

Status timeline:

Order Placed

Driver Assigned

Driver Arriving

Package Picked Up

In Transit

Delivered

Display the assigned driver’s:

Name

Profile photo

Phone/contact button

Vehicle type

Vehicle number

If Google Maps integration is available, display the pickup and destination on a map.

Structure the application so real-time driver GPS tracking can be added.



10. ORDER HISTORY

Create an order history screen.

Display previous deliveries with:

Order ID

Date

Destination

Delivery status

Amount

Allow users to tap an order to see full details.

Add filters:

All

Active

Completed

Cancelled



11. CUSTOMER PROFILE

Create:

Profile photo

Full name

Phone

Email

Saved addresses

Notifications settings

Help/support

Logout

Allow customers to edit their profile.



12. SAVED ADDRESSES

Allow customers to save frequently used locations.

Examples:

Home

Office

Other

Each saved address should contain:

Label

Address

Contact name

Phone number

Allow editing and deleting.



13. DRIVER APP

Create a dedicated driver dashboard.

Header:

“Good morning, [Driver Name]”

Display:

Today’s Deliveries

Show assigned delivery jobs.

Each delivery card should contain:

Order ID

Pickup location

Destination

Package type

Customer name

Status

Estimated earnings



14. DRIVER DELIVERY SCREEN

When a driver opens a delivery, show:

Order ID

Pickup address

Destination

Customer information

Package information

Special instructions

Buttons:

ACCEPT DELIVERY

NAVIGATE TO PICKUP

ARRIVED AT PICKUP

PICKED UP

START DELIVERY

DELIVERED

Only display the next appropriate action based on the current order status.



15. PROOF OF DELIVERY

When a driver completes a delivery, allow them to:

Upload a delivery photo

Enter recipient name

Optionally collect recipient signature

Add delivery notes

Then mark the order:

DELIVERED

Save proof of delivery securely in Firebase Storage.



16. DRIVER PROFILE

Display:

Driver name

Profile photo

Phone

Vehicle type

Vehicle registration number

Driver status

Completed deliveries

Rating placeholder

Add:

ONLINE / OFFLINE

toggle.



17. ADMIN DASHBOARD

Create a web-based admin dashboard.

Dashboard statistics:

Total customers

Total drivers

Active deliveries

Completed deliveries

Cancelled deliveries

Total delivery value

Create sections:

Orders

Admin can:

View orders

Search orders

Filter by status

Open order details

Assign drivers

Change delivery status

Customers

Admin can:

View customers

Search customers

View customer details

Disable/enable accounts

Drivers

Admin can:

View drivers

Approve drivers

Suspend drivers

View driver information

Assign deliveries

Pricing

Create a basic pricing-management page where administrators can configure:

Base delivery fee

Per-kilometer fee

Package-size fee

Additional service fees

Do not hard-code these values.



18. FIREBASE DATABASE

Create a scalable Firestore database structure.

Suggested collections:

users

drivers

orders

addresses

payments

notifications

pricing

proof_of_delivery

support_tickets

Each order should have fields such as:

orderId

customerId

driverId

pickupAddress

pickupLatitude

pickupLongitude

destinationAddress

destinationLatitude

destinationLongitude

recipientName

recipientPhone

packageType

packageDescription

packagePhoto

deliveryFee

status

createdAt

assignedAt

pickedUpAt

deliveredAt

proofOfDelivery

specialInstructions

Use appropriate timestamps.



19. ORDER STATUS SYSTEM

Use these statuses:

PENDING

CONFIRMED

DRIVER_ASSIGNED

DRIVER_ARRIVING

PICKED_UP

IN_TRANSIT

DELIVERED

CANCELLED

The customer, driver and admin interfaces should update automatically when the order status changes.



20. NOTIFICATIONS

Create a notification system.

Customers should receive notifications when:

Delivery is confirmed

Driver is assigned

Driver is arriving

Package has been picked up

Package is in transit

Package has been delivered

Delivery is cancelled

Drivers should receive notifications when:

A delivery is assigned

A delivery is changed

A delivery is cancelled

Use Firebase Cloud Messaging where supported.



21. MAPS

Prepare the application for Google Maps integration.

The app should support:

Selecting pickup location

Selecting destination

Displaying locations on a map

Calculating distance

Calculating estimated travel time

Structure the application so real-time driver location tracking can be added later.

Do not use fake tracking data in the production architecture.



22. PAYMENTS

Prepare a payment architecture that can support Nigerian payment providers.

The system should eventually support:

Card payment

Bank transfer

Wallet balance

Create a payment record for each order.

For the first version, create the payment architecture and a placeholder payment screen rather than pretending a payment has actually been processed.

Do not store card numbers or sensitive payment credentials directly in Firebase.



23. SECURITY

Implement:

Firebase Authentication

Role-based access control

Firestore security rules

Secure file uploads

Customer data protection

Driver/admin permission restrictions

Customers must only be able to access their own orders.

Drivers must only be able to access deliveries assigned to them.

Only administrators can manage all orders, customers and drivers.

Never expose Firebase secret keys or private credentials in the frontend.



24. CUSTOMER SUPPORT

Create a simple support section.

Options:

Contact KAGE

Report a delivery problem

Payment problem

Missing package

Other

Create a basic support-ticket structure in Firebase.



25. UI/UX REQUIREMENTS

The application must feel like a modern Nigerian technology/logistics company.

Use:

Dark charcoal backgrounds

Bright green CTAs

Large readable typography

Rounded cards

Simple icons

Clean navigation

Smooth transitions

Responsive layouts

Do not overload screens with information.

Prioritize usability.

The app must work well on smaller mobile screens.

Use accessible font sizes and strong contrast.



26. NAVIGATION

Customer bottom navigation:

Home | Orders | Track | Profile

Driver bottom navigation:

Dashboard | Deliveries | History | Profile

Admin navigation:

Dashboard | Orders | Customers | Drivers | Pricing | Settings



27. DEMO DATA

Create realistic demo data for development/testing.

Create:

5 sample customers

5 sample drivers

10 sample delivery orders

Several different delivery statuses

Clearly mark demo accounts/data so they can be removed before production.



28. DEVELOPMENT PRIORITY

Do NOT attempt to build every advanced feature at once.

Build the MVP in this order:

Authentication

Customer dashboard

Create delivery

Firebase order database

Order tracking/status

Driver dashboard

Driver order updates

Admin dashboard

Notifications

Maps

Payment integration

Advanced real-time tracking

Make sure the core delivery workflow works before adding advanced features.



29. IMPORTANT DEVELOPMENT RULE

Do not create fake buttons that appear to work but do nothing.

Every major button should either:

Perform the appropriate action

Navigate to an actual screen

Update the Firebase database

Or clearly display “Coming Soon” if the feature has not yet been implemented.

Do not claim that payment, GPS tracking or notifications are functional unless they are actually connected.



30. FINAL GOAL

Generate the first functional MVP of KAGE Logistics.

The primary workflow must work from beginning to end:

CUSTOMER REGISTERS

↓

CUSTOMER CREATES DELIVERY

↓

ORDER IS SAVED TO FIREBASE

↓

ADMIN SEES ORDER

↓

ADMIN ASSIGNS DRIVER

↓

DRIVER SEES ASSIGNMENT

↓

DRIVER UPDATES DELIVERY STATUS

↓

CUSTOMER SEES STATUS UPDATE

↓

DRIVER COMPLETES DELIVERY

↓

PROOF OF DELIVERY IS SAVED

↓

ORDER BECOMES DELIVERED

Build the application with clean, maintainable architecture so that features such as real-time GPS tracking, Nigerian payment integration, wallet, referrals, ratings, automated pricing and multi-city expansion can be added later.

Before generating the application, create the database structure, user roles, navigation structure and screen architecture logically so that the application remains scalable.

The final product should look and feel like a serious logistics startup, not a generic AI-generated demo.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://kage-fast-track.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/302d1c1f-709a-4bbf-96f3-e6e5709e5f2c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
