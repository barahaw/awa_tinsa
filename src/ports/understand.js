// عقد الفهم — عقود JSDoc فقط، التنفيذ في adapters/understand
// ports تستورد من engine فقط

/**
 * فهم جملة المستخدم بسياقها
 * @param {string} sentence الجملة بلهجة التاجر
 * @param {{mode: string, shopId: string}} context
 * @returns {Promise<
 *   {status: 'ok', tx: Object} |
 *   {status: 'ask', question: string} |
 *   {status: 'fail'}
 * >}
 * ما يخمّن بالمصاري أبداً: ناقص مبلغ = ask بسؤال واحد («بكم؟»)
 */
// export async function understand(sentence, context) {}

export {}
