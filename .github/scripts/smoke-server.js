const http = require('http');
const fs = require('fs');
const path = require('path');
const server = http.createServer((req, res) => {
  let p = req.url === '/' ? 'index.html' : req.url;
  p = path.join(__dirname, '..', '..', 'dist', decodeURIComponent(p));
  fs.readFile(p, (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.end('404');
    } else {
      res.end(data);
    }
  });
});
server.listen(8080, () => console.log('smoke-server started'));
