import { listQueues } from "../services/queueService.js";

export async function getQueues(req, res) {
  const queues = await listQueues({ status: req.query.status });
  res.status(200).json({ data: queues });
}
