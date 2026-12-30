import { isFullArray } from 'is-what'
import { F, O, S, U } from 'ts-toolbelt'
import { recursiveOmit } from './recursiveOmit.js'
import { recursivePick } from './recursivePick.js'

type DirectKeys<P extends string> = Exclude<P, `${string}.${string}`>
type SubPaths<P extends string, K extends string> = P extends `${K}.${infer Rest}` ? Rest : never
type OmitPathsValue<V, P extends string> = V extends { [key in string]: unknown }
  ? OmitPaths<V, P>
  : V
type OmitPaths<T, P extends string> = string extends P
  ? Partial<T>
  : {
      [K in keyof T as K extends DirectKeys<P> ? never : K]: K extends string
        ? [SubPaths<P, K>] extends [never]
          ? T[K]
          : OmitPathsValue<T[K], SubPaths<P, K>>
        : T[K]
    }

/**
 * Pick returns a new object with only the props you pick
 *
 * @template T
 * @template K
 * @param {T} obj The target object to pick props from
 * @param {K[]} keys An array of prop names you want to keep - allows dot-notation for nested props,
 *   eg. `nested.prop` will keep just `{ nested: { prop: 1 } }`
 * @returns {O.Pick<T, K>} A new object with just the picked props
 * @export
 */
export function pick<T extends { [key in string]: unknown }, K extends string>(
  obj: T,
  keys: F.AutoPath<T, K>[],
): U.Merge<O.P.Pick<T, S.Split<K, '.'>>> {
  if (!isFullArray(keys)) return {} as any

  return recursivePick(obj, keys) as any
}

export const fillable = pick

/**
 * Omit returns a new object without the props you omit
 *
 * @template T
 * @template K
 * @param {T} obj The target object to omit props from
 * @param {K[]} keys The prop names you want to omit
 * @returns {OmitPaths<T, K>} A new object without the omitted props
 * @export
 */
export function omit<T extends { [key in string]: unknown }, K extends string>(
  obj: T,
  keys: F.AutoPath<T, K>[],
): OmitPaths<T, K> {
  if (!isFullArray(keys)) return obj as any

  return recursiveOmit(obj, keys) as any
}

export const guard = omit
