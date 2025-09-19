#!/bin/bash

echo "🚀 Creating production-ready structure..."

# Constants
mkdir -p src/constants
touch src/constants/messages.ts
touch src/constants/statusCodes.ts

# Types
mkdir -p src/types
touch src/types/index.d.ts
touch src/types/user.ts
touch src/types/equipment.ts
touch src/types/transaction.ts

# Auth module
mkdir -p src/modules/auth
touch src/modules/auth/controller.ts
touch src/modules/auth/routes.ts
touch src/modules/auth/schema.ts
touch src/modules/auth/service.ts

# Jobs (Optional - scheduled tasks)
mkdir -p src/jobs
touch src/jobs/cleanup.ts
touch src/jobs/syncReports.ts

# Docs (Optional - Swagger/OpenAPI)
mkdir -p src/docs
touch src/docs/swagger.yaml

# Loaders (Optional - external service init)
mkdir -p src/loaders
touch src/loaders/dbLoader.ts
touch src/loaders/redisLoader.ts

# JWT and utility enhancements
touch src/utils/jwt.ts

# .env example
cp .env .env.example

echo "✅ All folders and boilerplate files created successfully."
