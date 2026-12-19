// الواجهة العامة الوحيدة للمحرك — كل استهلاك خارجي يمر من هنا
// engine نقي: ممنوع react / supabase / dexie / features / adapters / ui / app

export { understand } from './nlu/pipeline.js'
export { normalizeAr, generateNameKey, normalizeForSearch } from './nlu/normalize.js'
export { registerTxType, getTxType, getAllTxTypes } from './tx/registry.js'
export { txEffect, applyPending } from './ledger/index.js'
