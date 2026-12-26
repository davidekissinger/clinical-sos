import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export function build(){
 const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
 const page=read('template.html')
 const rules=read('rules.mjs').replace(/^export /gm,'')
 if(!page.includes('/*RULES*/')||rules.includes('</script'))throw Error('Unsafe or missing template binding')
 return page.replace('/*RULES*/',()=>rules)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 writeFileSync(process.argv[2]||'ClinicalSOS_Enrollment_Demo.html',build())
}
