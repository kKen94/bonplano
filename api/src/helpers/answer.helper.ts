/**
 * Answers a program: always in JSON, and never to be kept for the next one.
 *
 * @param body what it says.
 * @param status 200 when all went well.
 * @param headers what else goes with it.
 */
export function answer(
  body: Readonly<Record<string, unknown>>,
  status = 200,
  headers: Readonly<Record<string, string>> = {},
): Response {
  return Response.json(body, {
    status,
    headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers },
  });
}
