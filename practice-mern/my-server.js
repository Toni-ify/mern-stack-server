const http = require("http");
const path = require("path");
const fs = require("fs");
const fsPromises = require("fs").promises;

const PORT = process.env.PORT || 2500;

async function serveFile(filePath, contentType, response) {
  try {
    const rawData = await fsPromises.readFile(
      filePath,
      !contentType.includes("image") ? "utf8" : ""
    );

    const data =
      contentType === "application/json" ? JSON.parse(rawData) : rawData;

    response.writeHead(filePath.includes("404.index") ? 404 : 200, {
      "Content-Type": contentType,
    });
    response.end(
      contentType === "application/json" ? JSON.stringify(data) : data
    );
  } catch (error) {
    console.log(error);
    response.statusCode = 500;
    response.end();
  }
}

const server = http.createServer((req, res) => {
  console.log(req.url, req.method);
  extension = path.extname(req.url);

  let contentType;

  if (extension === ".js") {
    contentType = "text/javascript";
  } else if (extension === ".css") {
    contentType = "text/css";
  } else if (extension === ".json") {
    contentType = "application/json";
  } else if (extension === ".jpg") {
    contentType = "image/jpeg";
  } else if (extension === ".png") {
    contentType = "image/png";
  } else if (extension === ".txt") {
    contentType = "text/plain";
  } else {
    contentType = "text/html";
  }

  let filePath;

  if (contentType === "text/html" && req.url === "/") {
    filePath = path.join(__dirname, "views", "home.html");
  } else if (contentType === "text/html" && req.url.slice(-1) === "/") {
    filePath = path.join(__dirname, "views", req.url, "home.html");
  } else if (contentType === "text/html") {
    filePath = path.join(__dirname, "views", req.url);
  } else {
    filePath = path.join(__dirname, req.url);
  }

  if (!extension && req.url.slice(-1) !== "/") {
    filePath += ".html";
  }

  const fileExist = fs.existsSync(filePath);

  if (fileExist) {
    serveFile(filePath, contentType, res);
  } else {
    basename = path.parse(filePath).base;
    if (basename === "old-page.html") {
      res.writeHead(301, { location: "new-page.html" });
      res.end();
    } else if (basename === "www-page.html") {
      res.writeHead(301, { location: "/" });
      res.end();
    } else {
      serveFile(path.join(__dirname, "views", "404.html"), contentType, res);
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server running at port: ${PORT}`);
});
