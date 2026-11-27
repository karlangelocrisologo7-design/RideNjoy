import { ValueTransformer } from 'typeorm';

/** MySQL returns DECIMAL and BIGINT as strings to avoid precision loss; convert them to numbers for JSON. */
export const numeric: ValueTransformer = {
  to: (v?: number | null) => v,
  from: (v?: string | null) => (v === null || v === undefined ? v : Number(v)),
};
