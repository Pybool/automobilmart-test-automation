FROM mcr.microsoft.com/playwright:v1.40.1-jammy

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Install Playwright browsers
RUN npx playwright install chromium

# Run tests
CMD ["npm", "run", "test:regression"]
