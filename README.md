<img width="1200" height="310" alt="quickbite-banner" src="https://github.com/user-attachments/assets/4e315134-3b08-4660-8f33-fca2a033c20a" />
<div align="center">
  <img src="docs/assets/quickbite-banner.svg" alt="QuickBite — Customize. Order. Manage." width="100%" />

  <br />

  [![.NET](https://img.shields.io/badge/.NET-10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
  [![React](https://img.shields.io/badge/React-UI-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![SQL Server](https://img.shields.io/badge/SQL_Server-Database-A91D22?style=for-the-badge)](https://www.microsoft.com/en-us/sql-server)
  [![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

  **A full-stack fast food ordering and restaurant management application.**

  [Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Business Rules](#business-rules) · [Getting Started](#getting-started) · [API Reference](#api-reference)
</div>

---

## Overview

**QuickBite** connects the customer ordering experience with restaurant operations in a single application. Customers can browse the menu, customize ingredients, submit orders and follow their order history. Restaurant administrators can manage menu categories, products, ingredients, incoming orders and sales reports.

The project demonstrates full-stack development with ASP.NET Core, EF Core, SQL Server and a React/TypeScript client, with particular emphasis on business rules, authentication, authorization and server-side pricing.

> **Engineering focus:** The server is the authority for order prices and user identity. Historical order data is preserved independently of later menu changes.

## Features

<table>
<tr><th align="left">Customer storefront</th><th align="left">Restaurant administration</th></tr>
<tr><td>Browse the public menu</td><td>Manage categories and products</td></tr>
<tr><td>Customize product ingredients</td><td>Configure menu ingredients</td></tr>
<tr><td>Build a cart and submit orders</td><td>Manage incoming orders and statuses</td></tr>
<tr><td>Choose dine-in, takeaway or delivery</td><td>View sales summaries</td></tr>
<tr><td>Register, sign in and view order history</td><td>Review top-selling products</td></tr>
</table>

### Technology stack

| Layer | Technologies |
| --- | --- |
| Backend | .NET 10, ASP.NET Core Web API |
| Data access | Entity Framework Core 10, SQL Server |
| Security | JWT authentication, role-based authorization, BCrypt |
| API documentation | Scalar, OpenAPI |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Routing and data fetching | React Router, TanStack Query, Axios |
| State and forms | Zustand, React Hook Form, Zod |
| Experience and analytics | Motion, Lucide React, Recharts, Sonner |

## Architecture

The frontend and backend are separate applications. React handles the user interface and client-side interactions, while the ASP.NET Core API owns business rules and persistence.

```mermaid
flowchart LR
    C[Customer] --> UI[React + TypeScript]
    A[Restaurant Admin] --> UI
    UI -->|HTTP / JSON| API[ASP.NET Core Web API]
    API --> AUTH[JWT and Authorization]
    API --> BL[Business Logic]
    BL --> EF[Entity Framework Core]
    EF --> DB[(SQL Server)]
    DOC[Scalar / OpenAPI] -.-> API
    classDef frontend fill:#fff1e8,stroke:#f97316,color:#7c2d12;
    classDef backend fill:#ede9fe,stroke:#7c3aed,color:#4c1d95;
    classDef database fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e;
    class UI frontend;
    class API,AUTH,BL backend;
    class EF,DB database;
```

### Repository structure

```text
QuickBite/
├── Api/                       # ASP.NET Core backend
│   ├── Persistence/Seed/      # Database seed configuration
│   └── Properties/            # Launch profiles
├── Client/                    # React / TypeScript frontend
│   ├── vite.config.ts         # Vite configuration
│   └── .env.example           # Frontend environment template
├── docs/assets/               # README artwork
└── README.md
```

### Ordering sequence

```mermaid
sequenceDiagram
    actor Customer
    participant Web as React Client
    participant API as ASP.NET Core API
    participant DB as SQL Server
    Customer->>Web: Browse menu and customize products
    Web->>API: Request menu data
    API->>DB: Read menu
    DB-->>API: Products and ingredients
    API-->>Web: Menu data
    Customer->>Web: Confirm order
    Web->>API: POST /api/orders (JWT + selections)
    API->>API: Validate choices and calculate total
    API->>DB: Persist order and price snapshots
    DB-->>API: Saved order
    API-->>Web: Order response with final amount
    Web-->>Customer: Order confirmation
```

## Business rules

### Product customization and pricing

Product selections are sent to the API. The frontend cart total is a preview, not an authoritative payment or order total. The backend calculates the final amount using its own menu data and pricing rules.

| Order subtotal (before discount) | Discount | Delivery fee for Delivery orders |
| --- | ---: | ---: |
| Below 30 AZN | 0% | 2.50 AZN |
| 30 AZN to below 50 AZN | 10% | 2.50 AZN |
| 50 AZN and above | 15% | Free |

Dine-in and takeaway orders do not incur a delivery charge.

```mermaid
flowchart TD
    A[Product selections and quantities] --> B[Server-calculated subtotal]
    B --> C{Subtotal at least 50 AZN?}
    C -->|Yes| D[15% discount; free delivery]
    C -->|No| E{Subtotal at least 30 AZN?}
    E -->|Yes| F[10% discount]
    E -->|No| G[No discount]
    F --> H[Apply delivery fee if applicable]
    G --> H
    D --> I[Final order total]
    H --> I
```

For example, a delivery order with a subtotal of **34.10 AZN** receives a discount of **3.41 AZN**, with a delivery fee of **2.50 AZN**. The final amount is **33.19 AZN**.

### Order lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Confirmed
    Confirmed --> Preparing
    Preparing --> Ready
    Ready --> Completed
    Pending --> Cancelled
    Confirmed --> Cancelled
    Completed --> [*]
    Cancelled --> [*]
```

This diagram represents the intended order workflow from the project requirements. Customers may cancel their own pending orders; administrators manage status transitions under the backend's business rules.

### Historical order snapshots

Orders retain product and ingredient information at the time of purchase. Later menu edits must not rewrite historical order prices.

## Security

| Concern | Design |
| --- | --- |
| Password storage | BCrypt password hashing |
| Identity | Customer identity is obtained from the JWT |
| Access control | Customer and Admin roles, with order ownership checks |
| Public access | Anonymous menu browsing |
| Client token storage | JWT is not stored in localStorage |
| Secrets | User Secrets for local development; environment variables for deployment |
| Route guards | Frontend route protection is not a substitute for backend authorization |

Do not commit database credentials, JWT signing secrets, admin passwords or real environment files.

## Getting started

### 1. Prerequisites

- .NET 10 SDK
- Node.js and npm
- SQL Server or SQL Server LocalDB (Windows)
- `dotnet-ef` CLI for migrations

Clone the repository:

```bash
git clone https://github.com/EldarAslan-dev/QuickBite-Fast-Food-Ordering-API.git
cd QuickBite-Fast-Food-Ordering-API
```

### 2. Backend configuration

From the repository root:

```bash
cd Api
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=(localdb)\MSSQLLocalDB;Database=QuickBite;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:SecretKey" "<replace-with-your-own-strong-random-secret>"
cd ..
```

Replace the placeholder with a securely generated secret of at least 32 characters, consistent with the API's JWT configuration. The connection string above is a Windows LocalDB example; use the appropriate connection string for your SQL Server instance.

Configure the seeded admin account using the actual keys defined in [`Api/Persistence/Seed/DatabaseSeeder.cs`](Api/Persistence/Seed/DatabaseSeeder.cs) and the backend configuration. Provide credentials through User Secrets or environment variables rather than committing them.

### 3. Database migrations

Install the EF CLI if it is not already available. Select a version compatible with EF Core 10:

```bash
dotnet tool install --global dotnet-ef --version "10.*"
```

Apply existing migrations from the repository root:

```bash
dotnet ef database update --project Api/Api.csproj
```

When deliberately changing the schema, create and apply a new migration:

```bash
dotnet ef migrations add MigrationName --project Api/Api.csproj
dotnet ef database update --project Api/Api.csproj
```

### 4. Start the backend

```bash
dotnet restore
dotnet run --project Api/Api.csproj
```

### 5. Start the frontend

Open a second terminal at the repository root:

```bash
cd Client
npm install
npm run dev
```

Create `Client/.env` using `Client/.env.example` as the reference if local configuration is needed. The client uses `VITE_API_BASE_URL` for its API address. For local development, the supplied setup assumes the backend origin is `http://localhost:53553`; match the value and any path prefix to the actual API client configuration.

| Service | Local address |
| --- | --- |
| React frontend | [http://localhost:5173](http://localhost:5173) |
| ASP.NET Core API | [http://localhost:53553](http://localhost:53553) |
| Scalar API documentation | [http://localhost:53553/scalar/v1](http://localhost:53553/scalar/v1) |

> Both applications must be running. If the ports differ, check `Api/Properties/launchSettings.json`, `Client/vite.config.ts` and your terminal output. The addresses above are local development defaults, not a hosted demo.

## API reference

The API exposes the following main endpoints and resource routes. Use Scalar for the exact HTTP methods, request schemas and responses of resource routes.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a customer |
| `POST` | `/api/auth/login` | Authenticate a user |
| Resource | `/api/categories` | Menu categories |
| Resource | `/api/products` | Menu products and product information |
| Resource | `/api/ingredients` | Ingredient management |
| `POST` | `/api/orders` | Create an order |
| `GET` | `/api/orders/my` | Retrieve the signed-in customer's orders |
| Resource | `/api/orders` | Restaurant order management |
| `GET` | `/api/reports/sales` | Sales report (Admin) |
| `GET` | `/api/reports/top-products` | Best-selling products (Admin) |

Menu browsing is public. Management operations and reporting require the Admin role. Customer order access requires authentication and appropriate ownership.

## Frontend routes

| Route | Screen |
| --- | --- |
| `/` | Homepage |
| `/menu` | Menu catalog |
| `/menu/:id` | Product customization |
| `/cart` | Shopping cart |
| `/checkout` | Order submission |
| `/orders` | Customer order history |
| `/admin` | Restaurant management dashboard |

## Verification checklist

Use the running frontend and Scalar API documentation to verify the following scenarios. This checklist is a testing guide, not a claim that all scenarios have passed automated tests.

- [ ] Register and sign in as a customer.
- [ ] Browse the menu without authentication.
- [ ] Customize a product and place an order.
- [ ] Check discount boundaries at 30 and 50 AZN.
- [ ] Compare the cart estimate with the server-calculated total.
- [ ] Verify that a customer cannot access another customer's orders.
- [ ] Verify that a customer cannot access admin-only operations.
- [ ] Verify allowed and disallowed order status transitions.
- [ ] Change a menu price and confirm that historical order totals remain unchanged.
- [ ] Open the admin sales and top-products reports.

For a frontend production build:

```bash
cd Client
npm run build
```

## Scope

QuickBite is a portfolio application for demonstrating restaurant ordering and management workflows. The original API assignment does not require a real payment gateway or external delivery-provider integration. Do not enter real payment card data or treat the project as a live commercial checkout.

## Author

**Eldar Aslanov** — Full Stack Software Developer

[![GitHub](https://img.shields.io/badge/GitHub-EldarAslan--dev-181717?style=for-the-badge&logo=github)](https://github.com/EldarAslan-dev)
[![Repository](https://img.shields.io/badge/QuickBite-Source_Code-FF542E?style=for-the-badge&logo=github&logoColor=white)](https://github.com/EldarAslan-dev/QuickBite-Fast-Food-Ordering-API)

<div align="center">
  <sub>Built to explore full-stack engineering, real business rules and restaurant management workflows.</sub>
</div>
