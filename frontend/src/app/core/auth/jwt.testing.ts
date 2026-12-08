/** Só para os testes: monta um JWT com o conteúdo pedido (a assinatura é falsa). */
export function tokenDeTeste(dados: Record<string, unknown>): string {
  return `${base64Url({ alg: 'HS256' })}.${base64Url(dados)}.assinatura-de-teste`;
}

/** exp do JWT (em segundos) daqui a "minutos". Use negativo para um token vencido. */
export function expiraEm(minutos: number): number {
  return Math.floor(Date.now() / 1000) + minutos * 60;
}

function base64Url(valor: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(valor));
  const binario = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
