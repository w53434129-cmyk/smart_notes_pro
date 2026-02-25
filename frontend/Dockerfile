# ---------- Build Stage ----------
FROM node:20-alpine AS build

# Set working directory
WORKDIR /app

# Install bash and git (needed for some npm packages)
RUN apk add --no-cache bash git

# Downgrade npm for reliability with Tailwind
RUN npm install -g npm@9

# Copy package.json and package-lock.json first for caching
COPY package*.json ./

# Install dependencies including devDependencies
RUN npm install --include=dev

# Copy all source files
COPY . .

# Build frontend (Vite + Tailwind)
RUN npm run build

# ---------- Production Stage ----------
FROM nginx:alpine

# Copy build output to Nginx folder for serving UI
COPY --from=build /app/dist /usr/share/nginx/html

# Optional: copy entire app folder for inspection/debugging
COPY --from=build /app /app

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
