// Prefijos de área de 3 dígitos (los de 2 y 4 se resuelven aparte). Solo sirve para
// mostrar el número con el corte de siempre; el link de WhatsApp usa los dígitos.
const AREAS_DE_3 = new Set([
  '220', '221', '223', '230', '236', '237', '249', '260', '261', '263', '264', '266', '280',
  '291', '294', '297', '298', '299', '336', '341', '342', '343', '345', '348', '351', '353',
  '358', '362', '364', '370', '376', '379', '380', '381', '383', '385', '387', '388',
]);

/**
 * WhatsApp en formato internacional ("5493513881552") como se lee en Argentina
 * ("351 388-1552"). Si no es un celular argentino, devuelve los dígitos con "+".
 */
export function telefonoLegible(whatsapp: string): string {
  const digitos = whatsapp.replace(/\D/g, '');
  const local = /^549(\d{10})$/.exec(digitos)?.[1];
  if (!local) return `+${digitos}`;
  const largoArea = local.startsWith('11') ? 2 : AREAS_DE_3.has(local.slice(0, 3)) ? 3 : 4;
  const abonado = local.slice(largoArea);
  return `${local.slice(0, largoArea)} ${abonado.slice(0, -4)}-${abonado.slice(-4)}`;
}
