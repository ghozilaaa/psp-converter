export type JobStatus = "pending" | "converting" | "done" | "error";

export interface Job {
  id: string;
  status: JobStatus;
  progress: number;
  inputPath: string;
  outputPath: string;
  originalName: string;
  error?: string;
}

const jobs = new Map<string, Job>();

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function setJob(job: Job): void {
  jobs.set(job.id, job);
}

export function updateJob(id: string, updates: Partial<Job>): void {
  const job = jobs.get(id);
  if (job) {
    jobs.set(id, { ...job, ...updates });
  }
}
