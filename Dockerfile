FROM oven/bun:1.3-slim
WORKDIR /app
COPY server.ts .
ENV PORT=8080
EXPOSE 8080
CMD ["bun", "server.ts"]
