# Token Authentication Flow

## 1. Login Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant FE as Frontend (React)
    participant BE as Backend (.NET)
    participant R as Redis

    U->>FE: Nhập username/password
    FE->>BE: POST /Auth/LoginConfirm
    BE->>BE: Validate credentials
    
    alt Credentials Valid
        BE->>BE: Generate Access Token (30 min)
        BE->>BE: Generate Refresh Token
        BE->>R: Store refresh_token:{token} = accountId (7 days)
        BE->>R: Store account_tokens:{accountId} = [tokens]
        BE-->>FE: { accessToken, refreshToken }
        FE->>FE: Save tokens to localStorage
        FE->>FE: Update Zustand store
        FE-->>U: Redirect to Home/Admin
    else Credentials Invalid
        BE-->>FE: 400 Bad Request
        FE-->>U: Show error message
    end
```

## 2. API Request Flow (với Token hợp lệ)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as Axios Interceptor
    participant BE as Backend

    FE->>API: Call API (e.g., GET /Game)
    API->>API: Attach Authorization header
    API->>BE: Request + Bearer Token
    BE->>BE: Validate JWT Token
    BE-->>API: 200 OK + Data
    API-->>FE: Response data
```

## 3. Token Refresh Flow (Access Token hết hạn)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as Axios Interceptor
    participant BE as Backend
    participant R as Redis

    FE->>API: Call API
    API->>BE: Request + Expired Token
    BE-->>API: 401 Unauthorized
    
    API->>API: Check có refresh token?
    
    alt Có Refresh Token
        API->>BE: POST /Auth/RefreshToken
        BE->>R: Get accountId from refresh_token:{token}
        
        alt Refresh Token Valid
            R-->>BE: accountId
            BE->>BE: Generate new Access Token
            BE->>BE: Generate new Refresh Token
            BE->>R: Delete old refresh token
            BE->>R: Store new refresh token
            BE-->>API: { newAccessToken, newRefreshToken }
            API->>API: Update localStorage
            API->>API: Update Zustand store
            API->>BE: Retry original request + New Token
            BE-->>API: 200 OK + Data
            API-->>FE: Response data
        else Refresh Token Invalid/Expired
            R-->>BE: null
            BE-->>API: 401 Unauthorized
            API->>API: Clear all tokens
            API-->>FE: Redirect to /login
        end
    else Không có Refresh Token
        API->>API: Clear tokens
        API-->>FE: Redirect to /login
    end
```

## 4. Logout Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant R as Redis

    U->>FE: Click Logout
    FE->>BE: POST /Auth/RevokeToken { refreshToken }
    BE->>R: Delete refresh_token:{token}
    BE->>R: Remove from account_tokens:{accountId}
    BE-->>FE: 200 OK
    FE->>FE: Clear localStorage
    FE->>FE: Reset Zustand store
    FE-->>U: Redirect to /login
```

## 5. Logout All Devices Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant R as Redis

    U->>FE: Click "Logout All Devices"
    FE->>BE: POST /Auth/RevokeAllTokens
    BE->>R: Get account_tokens:{accountId}
    R-->>BE: [token1, token2, ...]
    
    loop For each token
        BE->>R: Delete refresh_token:{token}
    end
    
    BE->>R: Delete account_tokens:{accountId}
    BE-->>FE: 200 OK
    FE->>FE: Clear localStorage
    FE-->>U: Redirect to /login
```

## 6. Token Storage Structure (Redis)

```
┌─────────────────────────────────────────────────────────────┐
│                         REDIS                                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  refresh_token:{base64_token} = "accountId"                 │
│  ├── TTL: 7 days                                            │
│  └── Example: refresh_token:abc123... = "42"                │
│                                                              │
│  account_tokens:{accountId} = ["token1", "token2", ...]     │
│  ├── TTL: 7 days                                            │
│  └── Example: account_tokens:42 = ["abc123", "def456"]      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 7. Token Lifecycle

```
┌──────────────────────────────────────────────────────────────────┐
│                      TOKEN LIFECYCLE                              │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ACCESS TOKEN (JWT)                                               │
│  ├── Lifetime: 30 minutes                                         │
│  ├── Storage: localStorage (FE)                                   │
│  ├── Contains: accountId, username, role, email, permission       │
│  └── Usage: Authorization header cho mọi API request              │
│                                                                   │
│  REFRESH TOKEN                                                    │
│  ├── Lifetime: 7 days                                             │
│  ├── Storage: Redis (BE) + localStorage (FE)                      │
│  ├── Format: Base64 encoded random bytes                          │
│  └── Usage: Lấy access token mới khi hết hạn                      │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

## 8. Request Queue Flow (Multiple concurrent requests)

```mermaid
sequenceDiagram
    participant R1 as Request 1
    participant R2 as Request 2
    participant R3 as Request 3
    participant API as Axios Interceptor
    participant BE as Backend

    R1->>API: API Call
    R2->>API: API Call
    R3->>API: API Call
    
    API->>BE: R1 + Expired Token
    BE-->>API: 401
    
    Note over API: isRefreshing = true
    API->>API: Add R2, R3 to failedQueue
    
    API->>BE: POST /Auth/RefreshToken
    BE-->>API: New Tokens
    
    Note over API: isRefreshing = false
    Note over API: Process failedQueue
    
    par Retry all requests
        API->>BE: R1 + New Token
        API->>BE: R2 + New Token
        API->>BE: R3 + New Token
    end
    
    BE-->>API: All responses
    API-->>R1: Data
    API-->>R2: Data
    API-->>R3: Data
```

## Summary

| Component | Access Token | Refresh Token |
|-----------|--------------|---------------|
| Lifetime | 30 phút | 7 ngày |
| Storage (FE) | localStorage | localStorage |
| Storage (BE) | Không lưu | Redis |
| Mục đích | Xác thực API | Lấy access token mới |
| Khi hết hạn | Dùng refresh token | Redirect login |
