const fs = require("fs");
const fsPromises = require("fs").promises;
const path = require("path");
const { v4: uuid } = require("uuid");
const { format } = require("date-fns");
const eventEmitter = require("events");

const emitter = new eventEmitter();

async function logEvents(message) {
  const dateTime = format(new Date(), "ddMMyyyy\tHH:mm:ss");
  const id = uuid();
  const logItem = `${dateTime}\t${id}\t${message}\n`;
  console.log(logItem);

  try {
    if (!fs.existsSync(path.join(__dirname, "logs"))) {
      await fsPromises.mkdir(path.join(__dirname, "logs"));
    }

    await fsPromises.appendFile(
      path.join(__dirname, "logs", "logEvents.txt"),
      logItem
    );
  } catch (error) {
    console.log(error);
  }
}

// logEvents("Tony");

emitter.on("log", (msg) => {
  logEvents(msg);
});

emitter.emit("log", "Today is Sunday");
