# Use official Node.js Alpine base image
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package config files
COPY package*.json ./

# Install dependencies
RUN npm install --silent

# Copy all source files
COPY . .

# Expose port used by Vite dev server
EXPOSE 3000

# Start Vite dev server with host flag (mapped in npm script dev)
CMD ["npm", "run", "dev"]
