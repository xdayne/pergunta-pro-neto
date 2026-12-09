// Copiado de github.com/xdayne/confere-pix (MIT). Mantenha em sincronia.
/** CRC16-CCITT-FALSE (poly 0x1021, init 0xFFFF), usado no BR Code do Pix. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  const bytes = new TextEncoder().encode(payload);
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
