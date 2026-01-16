# Epic Game Web App Store

A full-stack web application for a game store platform, inspired by Epic Games Store. Built with .NET 8 backend and React frontend.

## 🎮 Features

### User Features
- Browse and search games
- View game details with screenshots
- Shopping cart management
- Secure checkout with multiple payment methods
- User profile and game library
- Purchase history

### Admin Features
- Dashboard with statistics
- Game management (CRUD)
- Account management
- Publisher & Genre management
- Discount management

## 🏗️ Architecture

### Backend (.NET 8)
```
├── Domain/              # Entities & Repository interfaces
├── Application/         # Business logic & Services
├── Infrastructure/      # Repository implementations & External services
├── DataAccess/          # EF Core DbContext
├── Controllers/         # API endpoints
├── Middleware/          # Auth & Exception handling
└── Models/              # Request/Response models
```

### Frontend (React)
```
epic/src/
├── core/                # API client, config
├── features/
│   ├── auth/           # Login, Register, Forgot Password
│   ├── games/          # Home, Store, Game Detail
│   ├── cart/           # Shopping Cart
│   ├── profile/        # User Profile, Library
│   └── admin/          # Admin Dashboard & Management
└── shared/             # Reusable components & utilities
```

## 🛠️ Tech Stack

### Backend
- .NET 8 Web API
- Entity Framework Core
- MySQL Database
- Redis (Caching & Refresh Tokens)
- Cloudinary (Image Upload)
- JWT Authentication
- BCrypt Password Hashing
- Swagger/OpenAPI

### Frontend
- React 18
- React Router v6
- Zustand (State Management)
- React Query (Server State)
- Axios (HTTP Client)
- TailwindCSS
- React Icons

## 📋 Prerequisites

- .NET 8 SDK
- Node.js 18+
- MySQL 8.0+
- Redis (optional, for caching)
- Cloudinary account (optional, for image upload)

## 🚀 Getting Started

### 1. Clone Repository
```bash
git clone <repository-url>
cd EpicGameWebAppStore
```

### 2. Database Setup
```bash
# Create database and run SQL scripts
mysql -u root -p < _Resource/EpicGameStore.sql
mysql -u root -p < _Resource/Insert_Table.sql
```

### 3. Backend Configuration

Update `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "Default": "Server=localhost;Database=epicgamestore;User=root;Password=yourpassword;",
    "Redis": "localhost:6379"
  },
  "Jwt": {
    "Key": "your-secret-key-at-least-32-characters",
    "Issuer": "EpicGameStore",
    "Audience": "EpicGameStore"
  },
  "Cloudinary": {
    "CloudName": "your-cloud-name",
    "ApiKey": "your-api-key",
    "ApiSecret": "your-api-secret"
  }
}
```

### 4. Run Backend
```bash
dotnet restore
dotnet run
```
Backend runs at: `http://localhost:5084`

### 5. Frontend Configuration

Create `epic/.env`:
```env
REACT_APP_API_URL=http://localhost:5084
```

### 6. Run Frontend
```bash
cd epic
npm install
npm start
```
Frontend runs at: `http://localhost:3000`

## 🔐 Authentication Flow

The application uses JWT with Refresh Token stored in Redis:

1. **Login**: Returns Access Token (30 min) + Refresh Token (7 days)
2. **API Requests**: Access Token in Authorization header
3. **Token Refresh**: Automatic refresh when Access Token expires
4. **Logout**: Revokes Refresh Token from Redis

See `_Resource/TokenFlow.md` for detailed diagrams.

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/Auth/LoginConfirm` | User login |
| POST | `/Auth/RegisterConfirm` | User registration |
| POST | `/Auth/RefreshToken` | Refresh access token |
| POST | `/Auth/RevokeToken` | Logout (revoke token) |
| POST | `/Auth/ForgotPassword` | Reset password |

### Games (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/Store/FeaturePage/GetAllGame` | Get all games |
| GET | `/Store/FeaturePage/GetGameById/{id}` | Get game by ID |
| GET | `/Store/FeaturePage/GetTopNewRelease` | Get new releases |
| GET | `/Store/FeaturePage/GetTrending` | Get trending games |

### Cart (Authenticated)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/Profile/ProfileUser/GetActiveCart` | Get active cart |
| POST | `/Cartdetail/AddCartDetail` | Add item to cart |
| DELETE | `/Cartdetail/DeleteCartDetail` | Remove item |
| PUT | `/Cart/Checkout/{cartId}` | Checkout |

### Admin (Admin/Moderator only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/Account/GetAll` | Get all accounts |
| POST | `/Game/CreateGame` | Create game |
| PUT | `/Game/UpdateGame/{id}` | Update game |
| DELETE | `/Game/DeleteGame/{id}` | Delete game |

## 📁 Project Structure

```
EpicGameWebAppStore/
├── Application/           # Business logic layer
│   ├── Common/           # Utilities (PasswordHasher, ApiResponse)
│   ├── Interfaces/       # Service interfaces
│   └── Services/         # Service implementations
├── Controllers/          # API Controllers
│   ├── Authentication/   # Auth endpoints
│   ├── BusinessUser/     # Admin endpoints
│   └── EndUser/          # User endpoints
├── DataAccess/           # Database context
├── Domain/               # Domain layer
│   ├── Entities/         # Entity models
│   └── Repository/       # Repository interfaces
├── Infrastructure/       # Infrastructure layer
│   ├── Repository/       # Repository implementations
│   └── Services/         # External services (Redis, Cloudinary)
├── Middleware/           # Custom middleware
├── Models/               # Request/Response models
├── epic/                 # React Frontend
│   └── src/
│       ├── core/         # Core utilities
│       ├── features/     # Feature modules
│       └── shared/       # Shared components
└── _Resource/            # SQL scripts, diagrams
```

## 🔧 Configuration

### Redis (Optional)
If Redis is not available, the app falls back to `NoCacheService` (no caching).

### Cloudinary (Optional)
If not configured, image upload features will be disabled.

## 👥 Default Roles

| Role | Permission |
|------|------------|
| Admin | Full access |
| Moderator | Manage games, accounts |
| Editor | Edit content |
| User | Browse, purchase |

## 📝 License

This project is for educational purposes.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
