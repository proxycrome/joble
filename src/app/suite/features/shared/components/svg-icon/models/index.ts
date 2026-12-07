import { APP_ICONS } from '../data';

type ElementType<T extends ReadonlyArray<unknown>> = T extends ReadonlyArray<
  infer ElementType
>
  ? ElementType
  : never;
export type IconDefinitions = ElementType<typeof APP_ICONS>;
