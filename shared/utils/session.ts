export function createTitle(msg: string) {
  const maxLength = 40
  return msg.length < maxLength ? msg : `${msg.slice(0, maxLength)}...`
}