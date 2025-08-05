// const fs = require("fs");
// const fsPromises = require("fs").promises;

import path from "path";
import url from "url";
/*
// readFileSync()
const data = fs.readFileSync("./fsDemo/test.txt", "utf8");
console.log(data);
*/

/*
// readFile() callback
fs.readFile("./fsDemo/test.txt", "utf8", (err, data) => {
  if (err) throw err;
  console.log(data);
});
*/
/*
// readFile() promise .then()
fsPromises
  .readFile("./fsDemo/test.txt", "utf8")
  .then((data) => console.log(data))
  .catch((err) => console.log(err));
*/

/*
// readFile() async/await
const readFile = async () => {
  try {
    data = await fsPromises.readFile("./fsDemo/test.txt", "utf8");
    console.log(data);
  } catch (error) {
    console.log(error);
  }
};
readFile();
*/

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// console.log("This is the: ", __filename);
console.log("This is the: ", __dirname);
