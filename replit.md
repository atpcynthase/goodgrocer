# GoodGrocer - Smart Multi-Store Grocery Optimization

## Overview

GoodGrocer is a web application that helps urban shoppers optimize their grocery shopping across multiple stores. The app compares prices and availability across different grocery stores, provides intelligent route planning, and offers savings insights to help users make informed shopping decisions.

**Core Value Proposition:**
- Compare entire grocery lists across multiple stores in real-time
- Optimize shopping routes for cost and time efficiency
- Track price history and discover substitutable products
- Plan multi-store shopping trips with minimal friction

**Target Users:** Urban adults (age 25-40) who shop at 2-4 stores weekly and want to save both money and time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Technology Stack

**Frontend Framework:**
- React 18 with TypeScript
- Vite for build tooling and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management

**UI Components:**
- Shadcn UI component library (Radix UI primitives)
- Tailwind CSS with custom design system
- Lucide icons for consistent iconography

**Backend Framework:**
- Express.js server with TypeScript
- Node.js runtime
- HTTP server for both API and static file serving

**Database:**
- PostgreSQL database
- Drizzle ORM for type-safe database queries
- Drizzle Kit for schema management and migrations

**Build Strategy:**
- Separate client and server builds
- Client: Vite production build to `dist/public`
- Server: esbuild bundling with selective dependency bundling for improved cold start performance
- Development: Vite middleware mode for HMR during development

### Application Architecture

**Monorepo Structure:**
The application follows a monorepo pattern with clear separation:
- `/client` - React frontend application
- `/server` - Express backend services
- `/shared` - Shared TypeScript types and schemas (Drizzle schemas, Zod validators)
- `/db` - Database connection and configuration

**State Management:**
- React Context API for global state (CartContext, LocationContext)
- TanStack Query for server state caching and synchronization
- Local component state for UI-specific concerns

**Data Flow:**
1. Client makes API requests to Express backend
2. Backend queries PostgreSQL via Drizzle ORM
3. Data is returned as JSON and cached by TanStack Query
4. React components consume cached data with automatic revalidation

### Key Features Architecture

**Grocery List Management:**
- Context-based cart system (`CartProvider`)
- Product catalog with mock data structure
- Real-time list building with instant UI feedback
- Product search and categorization

**Location Services:**
- Browser Geolocation API integration
- Google Maps Geocoding API for address resolution
- Location context provider for app-wide location access
- User location persistence in PostgreSQL

**Price Comparison:**
- Multi-store price data structure
- Real-time comparison calculations
- Store ranking by total cost
- Product availability tracking across stores

**Route Optimization:**
- Google Maps Distance Matrix API integration
- Dual optimization modes: cheapest vs. fastest
- Multi-stop route planning
- Travel time and distance calculations

**User Profiles:**
- User authentication schema (username/password)
- User-specific location preferences
- Settings management for shopping preferences

### Database Schema

**Users Table:**
- Primary key: UUID (auto-generated)
- Authentication: username (unique) and password fields
- Designed for future expansion (currently minimal auth)

**User Locations Table:**
- Foreign key relationship to users
- Geospatial data: latitude/longitude (decimal precision: 10,7)
- Address storage for display purposes
- Default location flag
- Created timestamp for tracking

**Schema Management:**
- Drizzle Zod integration for runtime validation
- Type-safe insert/select operations
- Migration files in `/migrations` directory

### API Design

**RESTful Endpoints:**
- `POST /api/geocode` - Convert addresses to coordinates
- `GET /api/user-location/:userId` - Retrieve user's saved location
- `POST /api/user-location` - Save new user location
- `PUT /api/user-location/:id` - Update existing location
- `POST /api/nearby-stores` - Find real grocery stores near user location via Google Places API

**Pricing APIs (Open Food Facts):**
- `GET /api/prices/search` - Search crowdsourced prices from Open Prices API
- `GET /api/prices/product/:barcode` - Get price history for a specific product
- `GET /api/prices/locations` - Get store locations with price data
- `GET /api/products/search` - Search products from Open Food Facts database
- `GET /api/products/:barcode` - Get product details by barcode
- `POST /api/pricing/compare` - Compare prices for multiple products (uses Open Prices with mock fallback)

**Instacart API (Prepared for Future):**
- `GET /api/instacart/products` - Search Instacart products (requires Partner API key)
- `GET /api/instacart/stores` - Get nearby stores with real-time pricing (requires Partner API key)
- Note: Apply for Instacart Developer Platform Partner API at https://www.instacart.com/company/business/developers

**Request/Response Pattern:**
- JSON-based communication
- Consistent error handling with appropriate HTTP status codes
- Request body validation using Zod schemas

### Development Features

**Replit Integration:**
- Vite plugin for runtime error overlays
- Development banner for Replit environment
- Cartographer plugin for code navigation
- Custom meta image plugin for OpenGraph tags

**Hot Module Replacement:**
- Vite HMR during development
- WebSocket connection on `/vite-hmr` path
- Automatic page reload on template changes

**Build Optimization:**
- Selective dependency bundling (allowlist approach)
- Server dependencies bundled to reduce syscalls
- External dependencies list to minimize bundle size
- Tree-shaking and code splitting

### Styling Architecture

**Design System:**
- CSS custom properties for theming
- Color palette: Emerald (primary), Slate Blue (secondary), Orange (accent)
- Consistent spacing and border radius tokens
- Dark mode support via CSS variables

**Component Variants:**
- Class Variance Authority (CVA) for component variants
- Tailwind utility classes for rapid development
- Custom utility functions (cn) for conditional class merging

**Typography:**
- Font families: DM Sans, Inter, JetBrains Mono
- Semantic font size scales
- Consistent line heights and letter spacing

### Error Handling

**Client-Side:**
- Toast notifications for user feedback
- Form validation with error states
- Network error boundaries
- Loading states for async operations

**Server-Side:**
- Request validation with Zod schemas
- Database error handling
- API error responses with descriptive messages
- Logging middleware for request tracking

## External Dependencies

**Google Maps Platform:**
- Geocoding API for address-to-coordinate conversion
- Distance Matrix API for route calculations and travel time estimates
- API key required in environment variables (`GOOGLE_MAPS_API_KEY`)

**Database:**
- PostgreSQL database connection
- Connection string required in environment variables (`DATABASE_URL`)
- Provisioned via Replit or external provider

**Build Tools:**
- Node.js (ESM modules)
- TypeScript compiler for type checking
- PostCSS with Autoprefixer for CSS processing

**UI Libraries:**
- Radix UI primitives (25+ component packages)
- Embla Carousel for image carousels
- React Hook Form with Hookform Resolvers for form management
- Date-fns for date manipulation

**Development Dependencies:**
- Vite plugins ecosystem (@replit/* plugins)
- Drizzle Kit for database migrations
- ESBuild for server bundling

**Authentication (Planned):**
- Schema supports username/password authentication
- No active authentication middleware currently implemented
- Future integration points prepared in storage layer