FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY tsconfig.json ./

# Copy service files
COPY url-shortener/package*.json ./url-shortener/
COPY url-shortener/tsconfig.json ./url-shortener/
COPY url-shortener/src ./url-shortener/src

# Install ALL dependencies (including root)
RUN npm install
RUN cd url-shortener && npm install

# Build
RUN cd url-shortener && npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy service package.json (has the start script)
COPY --from=builder /app/url-shortener/package*.json ./

# Copy built files
COPY --from=builder /app/url-shortener/dist ./dist

# Copy node_modules from builder (includes all dependencies from root)
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 8000

CMD ["npm", "start"]
