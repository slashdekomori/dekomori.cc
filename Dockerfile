FROM nginx:alpine

COPY index.html style.css favicon.ico /usr/share/nginx/html/
COPY src /usr/share/nginx/html/src

EXPOSE 80
