type TaskFunction = () => Promise<void>;
interface JobOptions {
  /** The task to be executed */
  task: TaskFunction;
  /** Job run interval in milliseconds */
  interval: number;
  /** Flag to run the task immediately when created */
  start?: boolean;
}

/** A Job defines a task to be executed on a specific interval */
export class Job {
  private intervalRef: any;
  private interval = 0;
  private task: TaskFunction;

  constructor(public options: JobOptions) {
    this.interval = options.interval;
    this.task = options.task;
    const start = options.start ?? true;

    if (start) this.run();
  }

  /** Manually start a task */
  public run(): void {
    this.intervalRef = setInterval(async () => {
      await this.task();
    }, this.interval);
  }

  /** Stop a task */
  public stop(): void {
    clearInterval(this.intervalRef);
  }
}
