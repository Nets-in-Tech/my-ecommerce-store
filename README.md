# Full-Stack E-Commerce Storefront & Admin Portal

A premium, high-performance web application built with Next.js, PostgreSQL, and Tailwind CSS. This project features a dynamic shopping storefront and a fully secured internal management dashboard.

---

## 🚀 Features

### Client Storefront
* **Product Catalog & Detail Pages:** Clean, fast browsing layout connecting seamlessly to dedicated, dynamic product view pages.
* **Persistent Shopping Cart:** A slide-out cart drawer that holds onto your items and calculates totals seamlessly, even if you close the tab or refresh the page.
* **Secure Checkout Flow:** A complete order completion pipeline that gathers shipping details and validates item pricing securely from the database to prevent front-end tampering.

### Admin Panel & Security
* **Protected Admin Routes:** An internal control panel safely locked behind an authentication barrier using Next.js Middleware. 
* **Secure Session Management:** Uses secure HTTP-only cookies to keep you logged in safely while managing inventory.
* **Product Management Dashboard:** A dedicated interface for authorized users to add, edit, and track items in the store's inventory.

---

## 🛠️ Tech Stack

* **Framework:** Next.js (App Router, Server Components, and API Route Handlers)
* **Styling:** Tailwind CSS (Modern, minimalist design)
* **Database & ORM:** PostgreSQL running inside a Docker container, managed via Prisma ORM
* **State Management:** React Context API paired with browser storage sync

