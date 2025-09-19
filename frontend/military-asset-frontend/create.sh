#!/bin/bash

# Root folder
mkdir -p src

# Subfolders
mkdir -p src/api
mkdir -p src/store
mkdir -p src/components
mkdir -p src/pages

# Files
touch src/api/client.ts
touch src/store/auth.ts

touch src/components/Layout.tsx
touch src/components/ProtectedRoute.tsx
touch src/components/Card.tsx

touch src/pages/Login.tsx
touch src/pages/Dashboard.tsx
touch src/pages/Equipment.tsx

touch src/App.tsx
touch src/main.tsx
touch src/index.css

echo "Project structure created successfully!"
