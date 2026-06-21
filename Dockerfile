# Use official Node.js Alpine base image for a lightweight container
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /usr/src/app

# Copy package configuration files
COPY package*.json ./

# Install dependencies
RUN npm install --silent

# Copy local code into the container (respects .dockerignore)
COPY . .

# Expose backend API port
EXPOSE 8080

# Command to run the application
CMD ["npm", "start"]
