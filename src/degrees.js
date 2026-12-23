// 2022 national catalogue, notes 5–6. Admissions codes can name a field
// within a professional category. Never infer a dual-category academic award.
const awards={
  '0854':'电子信息硕士','0855':'机械硕士','0858':'能源动力硕士',
  '0802':'工学硕士','0807':'工学硕士','0808':'工学硕士','0810':'工学硕士','0811':'工学硕士'
}
const dual=new Set(['0801','0809','0812','1401','1405'])
export function degree({code,id}){
  if(id==='m-cas-sh')return '工学硕士（2026 口径）'
  const category=code.slice(0,4)
  if(dual.has(category))return '学硕 · 工学或理学待核'
  if(code==='089902')return '学硕 · 授位门类待核'
  if(!awards[category])throw new Error('Unverified degree code '+code)
  return awards[category]
}
