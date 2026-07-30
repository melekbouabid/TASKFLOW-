FROM node:18-alpine

WORKDIR /usr/src/app

# install dependencies (production)
COPY package*.json ./
RUN npm install --production

# copy app sources
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
