FROM node:22-alpine AS build

WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend ./

ARG VITE_API_BASE_URL=http://localhost:8000
ARG VITE_VOICE_WS_URL=ws://localhost:8000/api/voice
ARG VITE_DEMO_MODE=false

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_VOICE_WS_URL=${VITE_VOICE_WS_URL} \
    VITE_DEMO_MODE=${VITE_DEMO_MODE}

RUN npm run build

FROM nginx:1.27-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
