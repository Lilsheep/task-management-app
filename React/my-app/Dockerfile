FROM node:22.18.0-alpine
WORKDIR /usr/local/app
COPY ./package.json ./package-lock.json ./
RUN npm install
COPY ./public ./public
COPY ./src ./src
EXPOSE 3000
CMD ["npm", "start"]