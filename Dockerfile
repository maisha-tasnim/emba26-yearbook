FROM node:18-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy prisma schema first (needed for generate)
COPY prisma ./prisma/

# Generate Prisma client
RUN npx prisma generate

# Copy the rest of the app
COPY . .

# Build Next.js
RUN npm run build

EXPOSE 3000

# At startup: push schema to DB (creates dev.db if needed), then start
CMD ["sh", "-c", "npx prisma db push && npm start"]
