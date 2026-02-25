FROM node:18
WORKDIR /app
COPY package*.json . 
RUN npm install           # installs aws-sdk too
COPY . .
EXPOSE 3000
CMD ["node","server.js"]
