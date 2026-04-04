# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm config set fetch-timeout 300000 \
    && npm ci --legacy-peer-deps

# Copy source and build
# VITE_API_BASE_URL is left empty so fetch() uses relative /api/... paths,
# which nginx proxies to the Go backend container.
COPY . .
RUN npm run build

# Production stage — nginx to serve static files
FROM nginx:alpine

# Custom nginx config (SPA routing + /api proxy)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
