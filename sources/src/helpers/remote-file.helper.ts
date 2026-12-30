import { USER_AGENT } from '../constants/reading.ts';
import { PIECE } from '../constants/world-map.ts';
import type { Attempt } from '../models/attempt.model.ts';
import type { RemoteFile } from '../models/remote-file.model.ts';
import { askAgain, isWorthAgain } from './ask-again.helper.ts';

/** Opens a file of open data that is too large to be kept: each piece is asked for on its own, and again when it breaks. */
export function openRemoteFile(url: string, bytes: number): RemoteFile {
  const { minutesInAll, pausesInSeconds } = PIECE;

  return {
    url,
    bytes,
    read: (from, to) => {
      return askAgain(`${url} from byte ${from}`, () => askPiece(url, from, to), minutesInAll, pausesInSeconds);
    },
  };
}

async function askPiece(url: string, from: number, to: number): Promise<Attempt<Buffer>> {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Range: `bytes=${from}-${to - 1}` },
    signal: AbortSignal.timeout(PIECE.patienceInSeconds * 1000),
  });

  if (response.status !== 206) {
    // It may be about to send the whole file.
    await response.body?.cancel();

    return { problem: `it answers ${response.status}`, isWorthAgain: isWorthAgain(response.status) };
  }

  const piece = Buffer.from(await response.arrayBuffer());

  return piece.length === to - from ? { answer: piece } : { problem: 'its answer is not whole', isWorthAgain: true };
}
