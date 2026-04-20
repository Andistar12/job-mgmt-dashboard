FROM node:22

ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

WORKDIR /app

# Install Playwright chromium browser with required system dependencies first
# This must happen before COPY to ensure browser binaries are available
RUN apt-get update && apt-get install -y \
    ca-certificates \
    fonts-noto-color-emoji \
    libasound2 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libdrm2 \
    libgbm1 \
    libnss3 \
    libpango-1.0-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxrandr2 \
    libxkbcommon0 \
    libxkbfile1 \
    libdbus-1-3 \
    libatspi2.0-0 \
    libx11-6 \
    libxcb1 \
    && rm -rf /var/lib/apt/lists/* \
    && npx playwright install chromium

# Copy source code first to leverage Docker layer caching
COPY . .

# Install dependencies from package-lock.json for reproducible builds
RUN npm ci

EXPOSE 3000

CMD ["/app/node_modules/.bin/vite", "--host", "0.0.0.0"]
