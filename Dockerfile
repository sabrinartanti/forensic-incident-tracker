# ==========================================
# STAGE 1: Build the React SPA Application
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package configurations
COPY package.json package-lock.json ./

# Install exact dependency versions from lockfile
RUN npm install

# Copy the rest of the source code
COPY . .

# Build the application
# This compiles TypeScript and bundles assets with Vite into /app/dist
RUN npm run build

# ==========================================
# STAGE 2: Serve the Static Assets via Nginx
# ==========================================
FROM nginx:stable-alpine

# Copy custom Nginx configuration for single page apps
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build output from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80 to client requests
EXPOSE 80

# Start Nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
