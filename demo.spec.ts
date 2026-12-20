import {test,expect} from '@playwright/test'
for(const [i,name] of ['Register employment','Register move','Publish opportunity'].entries()){
test(name,async({page},info)=>{
const errors:string[]=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto('./')
const click=(s:string)=>page.getByRole('button',{name:s,exact:true}).first().click()
const layout=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
await layout()
if(!i)await page.screenshot({path:'docs/'+info.project.name+'.png',fullPage:true})
await click('Explore the architecture →')
await page.getByLabel('Scenario',{exact:true}).selectOption(String(i))
await page.getByLabel('Speed').selectOption('5')
await click(name)
if(i)await click('Approve')
await expect(page.getByText(/LIVE ACTIVITY.*Completed/)).toBeVisible()
await layout()
if(!i){
await page.screenshot({path:'docs/flow-'+info.project.name+'.png',fullPage:true})
await page.getByRole('button',{name:/days · 90/}).click()
await expect(page.getByText(/LIVE ACTIVITY.*Completed/)).toBeVisible()
}
await page.locator('nav button').nth(1).click()
await expect(page.getByText(new RegExp(['PostingReceipt','HomeReceipt','BidReceipt'][i])).first()).toBeVisible()
await page.locator('nav button').nth(5).click()
const dl=page.waitForEvent('download')
await page.getByText('profiles.ttl',{exact:true}).click()
expect((await dl).suggestedFilename()).toBe('profiles.ttl')
await page.locator('nav button').nth(2).click()
await click('Revoke mandate')
await click('Ecosystem')
await expect(page.getByText(/LIVE ACTIVITY.*Denied/)).toBeVisible()
expect(errors).toEqual([])
})
}
