// stub فهم — يرجّع fail دائماً حتى يوصل engine.js الحقيقي
// عند التوصيل: يستبدل هذا الملف بدون لمس الشاشات (نفس العقد)

export async function understand(_sentence, _context) {
  return { status: 'fail' }
}
