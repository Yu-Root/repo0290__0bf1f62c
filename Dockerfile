FROM node:20-alpine

RUN apk add --no-cache postgresql-client

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN chmod +x entrypoint.sh

RUN npm run build

EXPOSE 3001

ENTRYPOINT ["/app/entrypoint.sh"]

CMD ["npm", "run", "start:prod"]
