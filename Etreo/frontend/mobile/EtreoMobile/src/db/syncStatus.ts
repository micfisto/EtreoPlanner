import { getQueueStats } from './syncQueue';

export type SyncStatus =
    | 'synchronized'
    | 'synchronizing'
    | 'pending'
    | 'failed';

export async function getSyncStatus(): Promise<SyncStatus> {
    const { pending, failed } = await getQueueStats();
    if (failed > 0) return 'failed';
    if (pending > 0) return 'pending';
    return 'synchronized';
}
