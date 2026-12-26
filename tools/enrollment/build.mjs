import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
export function build(){
 const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
 const page=read('template.html')
 const rules=read('rules.mjs').replace(/^export /gm,'')
 if(!page.includes('/*RULES*/')||rules.includes('</script'))throw Error('Unsafe or missing template binding')
 const css=read('../../src/index.css').match(/:root\s*\{([^}]*)\}/)?.[1]
 const tokens=['background','foreground','primary','primary-foreground','secondary',
   'secondary-foreground','muted-foreground','border','ring','lavender','sos-deep',
   'radius','font-body','font-heading']
 const declarations=tokens.map(key=>{
   const value=css?.split('--'+key+':')[1]?.split(';')[0]?.trim()
   if(!value||/[<>{}]/.test(value)||/url\(/i.test(value))throw Error('Missing or invalid brand token: '+key)
   return '--'+key+':'+value+';'
 })
 const logo=readFileSync(new URL('../../public/assets/brand/clinical-sos-horizontal.jpg',import.meta.url))
 if(!page.includes('/*BRAND*/')||!page.includes('BRAND_LOGO'))throw Error('Missing brand bindings')
 return page.replace('/*BRAND*/',()=>':root{'+declarations.join('')+'}')
   .replace('BRAND_LOGO',()=>logo.toString('base64'))
   .replace('/*RULES*/',()=>rules)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 writeFileSync(process.argv[2]||'ClinicalSOS_Enrollment_Demo.html',build())
}
