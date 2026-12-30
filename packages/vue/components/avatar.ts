/** 官网原有的 djb2 配色。只将色号传给界面，服务端不必把账号 ID 发给页面。 */
export function ylfAvatarSky(seed?: string | null): number {
  const key = seed?.trim()
  if (!key)
    return 0

  let hash = 5381
  for (let i = 0; i < key.length; i++)
    hash = (hash * 33 + key.charCodeAt(i)) >>> 0
  return hash % 8
}
