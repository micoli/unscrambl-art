/** Gives an order to a worker, so that the page never freezes. An aborted order never answers. */
export const workApart = <Answer>(worker: Worker, order: unknown, signal?: AbortSignal) =>
  new Promise<Answer>((resolve, reject) => {
    signal?.addEventListener('abort', () => worker.terminate())
    worker.onmessage = ({ data }: MessageEvent<Answer>) => {
      worker.terminate()
      resolve(data)
    }
    worker.onerror = (event) => {
      worker.terminate()
      reject(new Error(event.message))
    }
    worker.postMessage(order)
  })
