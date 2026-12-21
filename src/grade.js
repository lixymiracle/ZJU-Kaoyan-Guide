// These tiers describe preparation risk for a ZJU vehicle engineering student.
// Keep the ordinal judgments separate from historic admissions facts.
export const dimensions=['专业课','初试竞争','复试','跨考成本']
export const tierNames={3:'相对稳妥',4:'难度较高',5:'冲刺'}
export function gradeProgram(p,row) {
 const [,entry,,gap]=row.values
 const fewSeats=['计划','差额估算','合计','含专项'].includes(p.scope)&&p.quota>0&&p.quota<10
 const provisional=!!row.proxy||row.values.some(v=>v==null)
 const hurdles=row.values.filter(v=>v>=4).length
 const stretch=entry===5||gap===5||fewSeats
 const lower=!provisional&&entry<=3&&hurdles<=1&&!!row.condition
 const level=stretch?5:lower?3:4
 return {...row,p,level,tier:tierNames[level],fewSeats,provisional,
   stars:'★'.repeat(level)+'☆'.repeat(5-level)}
}
