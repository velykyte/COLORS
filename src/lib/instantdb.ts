import { init, tx } from '@instantdb/react';

const APP_ID = '1ff6c911-edd0-443d-a052-ff6f103daf51';

export type Schema = {
  palettes: {
    id: string;
    imageDataUrl: string;
    colors: string[];
    likedBy: string[];
    categories: string[];
    createdAt: number;
    createdBy?: string;
    deleted?: boolean;
  };
};

export const db = init<Schema>({ appId: APP_ID });
export { tx };
