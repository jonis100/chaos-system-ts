FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY tsconfig.json ./

# Copy service files
COPY load-generator/package*.json ./load-generator/
COPY load-generator/tsconfig.json ./load-generator/
COPY load-generator/src ./load-generator/src

# Install ALL dependencies (including root)
RUN npm install
RUN cd load-generator && npm install

# Build
RUN cd load-generator && npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy service package.json (has the start script)
COPY --from=builder /app/load-generator/package*.json ./

# Copy built files
COPY --from=builder /app/load-generator/dist ./dist

# Copy node_modules from builder (includes all dependencies from root)
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 8001

CMD ["npm", "start"]
