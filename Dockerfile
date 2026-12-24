FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ENV PORT=7860
EXPOSE 7860

CMD ["node", "pokemon-showdown", "start", "--no-security"]
