class LoggerService {

  debug: (message: any) => void = (msg) => {
    console.log(msg);
  }

  error: (message: any) => void = (message) => {
    console.error(message);
  }

}

export const logger = new LoggerService();
