export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export interface LogEntry {
  timestamp: string;
  level: string;
  context: string;
  message: string;
  data?: any;
}

export class Logger {
  private static level: LogLevel = LogLevel.INFO;

  static setLevel(level: LogLevel) {
    this.level = level;
  }

  private static log(level: LogLevel, context: string, message: string, data?: any) {
    if (level < this.level) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level: LogLevel[level],
      context,
      message,
      data,
    };

    const output = JSON.stringify(entry);
    if (level === LogLevel.ERROR) {
      console.error(output);
    } else if (level === LogLevel.WARN) {
      console.warn(output);
    } else {
      console.log(output);
    }
  }

  static debug(context: string, message: string, data?: any) {
    this.log(LogLevel.DEBUG, context, message, data);
  }

  static info(context: string, message: string, data?: any) {
    this.log(LogLevel.INFO, context, message, data);
  }

  static warn(context: string, message: string, data?: any) {
    this.log(LogLevel.WARN, context, message, data);
  }

  static error(context: string, message: string, data?: any) {
    this.log(LogLevel.ERROR, context, message, data);
  }

  private static timers: Map<string, number> = new Map();

  static startTimer(label: string) {
    this.timers.set(label, Date.now());
  }

  static endTimer(label: string, context: string) {
    const start = this.timers.get(label);
    if (start) {
      const duration = Date.now() - start;
      this.info(context, `Performance: ${label} took ${duration}ms`);
      this.timers.delete(label);
      return duration;
    }
    return 0;
  }
}
