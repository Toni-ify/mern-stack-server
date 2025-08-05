const http = require("http");
const path = require("path");
const fs = require("fs");
const fsPromises = require("fs").promises;

const logEvents = require("./logEvents");
const EventEmitter = require("events");
class Emitter extends EventEmitter {}

// initialise object
const myEmitter = new Emitter();

// listens to log event
myEmitter.on("log", (msg, fileName) => logEvents(msg, fileName));

// Set the server port, using environment variable or fallback to 3500
const PORT = process.env.PORT || 3500;

// Serve a file to the client based on the requested path and content type
async function serveFile(filePath, contentType, response) {
  try {
    // Read the file from the given path
    // If it's not an image, read it as a UTF-8 string; otherwise, read it as binary
    const rawData = await fsPromises.readFile(
      filePath,
      !contentType.includes("image") ? "utf8" : ""
    );

    // If the content is JSON, parse it into a JavaScript object; otherwise, keep it as-is
    const data =
      contentType === "application/json" ? JSON.parse(rawData) : rawData;

    // Set the HTTP status code:
    // 404 if the file path includes "404.html", otherwise 200 (OK)
    // Also set the appropriate Content-Type header
    response.writeHead(filePath.includes("404.html") ? 404 : 200, {
      "Content-Type": contentType,
    });

    // Send the response:
    // If it's JSON, stringify the object before sending; otherwise, send the raw data
    response.end(
      contentType === "application/json" ? JSON.stringify(data) : data
    );
  } catch (error) {
    // If there's an error, emit a log event with the error details
    myEmitter.emit("log", `${error.name}\t${error.message}`, "errorLog.txt");

    // Also log the error to the console for debugging
    console.log(error);

    // Set the response status to 500 (Internal Server Error)
    response.statusCode = 500;

    // End the response without sending any data
    response.end();
  }
}

// Create an HTTP server
const server = http.createServer((req, res) => {
  // Log the requested URL and HTTP method
  console.log(req.url, req.method);

  // Emit event
  myEmitter.emit("log", `${req.url}\t${req.method}`, "reqLog.txt");

  // Get the file extension from the request URL
  const extension = path.extname(req.url);

  let contentType;

  // Determine the appropriate content type based on the file extension
  if (extension === ".css") {
    contentType = "text/css";
  } else if (extension === ".js") {
    contentType = "text/javascript";
  } else if (extension === ".json") {
    contentType = "application/json";
  } else if (extension === ".jpg") {
    contentType = "image/jpeg";
  } else if (extension === ".png") {
    contentType = "image/png";
  } else if (extension === ".txt") {
    contentType = "text/plain";
  } else {
    // Default to HTML for other cases
    contentType = "text/html";
  }

  let filePath;

  // Build the correct file path to serve based on the URL
  if (contentType === "text/html" && req.url === "/") {
    // Serve homepage
    filePath = path.join(__dirname, "views", "index.html");
  } else if (contentType === "text/html" && req.url.slice(-1) === "/") {
    // Serve index.html for directories (Fixing the typo from "viwes" to "views")
    filePath = path.join(__dirname, "views", req.url, "index.html");
  } else if (contentType === "text/html") {
    // Serve other HTML pages
    filePath = path.join(__dirname, "views", req.url);
  } else {
    // Serve non-HTML static files
    filePath = path.join(__dirname, req.url);
  }

  /*
    let filePath =
    contentType === "text/html" && req.url === "/"
      ? path.join(__dirname, "views", "index.html") // Serve homepage
      : contentType === "text/html" && req.url.slice(-1) === "/"
      ? path.join(__dirname, "viwes", req.url, "index.html") // (Typo alert: should be "views")
      : contentType === "text/html"
      ? path.join(__dirname, "views", req.url) // Serve other HTML pages
      : path.join(__dirname, req.url); // Serve non-HTML static files
    */

  // If no extension in URL and no trailing slash, assume .html
  if (!extension && req.url.slice(-1) !== "/") {
    filePath += ".html";
  }

  // Check if the file exists
  const fileExist = fs.existsSync(filePath);

  if (fileExist) {
    // Serve the existing file
    serveFile(filePath, contentType, res);
  } else {
    // File does not exist, check for redirect or 404
    let basename = path.parse(filePath).base;

    if (basename === "old-page.html") {
      // Redirect old-page.html to new-page.html
      res.writeHead(301, { Location: "/new-page.html" });
      res.end();
    } else if (basename === "www-page.html") {
      // Redirect www-page.html to homepage
      res.writeHead(301, { Location: "/" });
      res.end();
    } else {
      // Serve custom 404 page
      serveFile(path.join(__dirname, "views", "404.html"), "text/html", res);
    }
  }
});

// Start listening on the specified port
server.listen(PORT, () => console.log(`Server running on port: ${PORT}`));

/*
  let path;

  if (req.url === "/" || req.url === "index.html") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html");
    path = pat.join(__dirname, "views", "index.html");
    fs.readFile(path, "utf8", (err, data) => {
      console.log(data);
      res.end(data);
    });
  }
    */
