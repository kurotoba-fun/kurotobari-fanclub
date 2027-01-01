import { expect, test } from '@playwright/test';
import { capture } from './capture.mjs';

test('絞り込みを保って全表示から先頭に戻り、演出を再生・停止・拡大できる', async ({page,context,baseURL},info)=>{
  // Full-gallery DOM snapshots and screenshots can exceed 90s across devices.
  test.setTimeout(180_000);
  const errors=[];
  page.on('pageerror', error=>errors.push(error.message));
  await context.addCookies([{name:'galleryWelcomeShirabe202612Dismissed',value:'true',url:new URL(baseURL).origin}]);
  await page.addInitScript(()=>{
    localStorage.setItem('galleryFilter','調');
    document.addEventListener('DOMContentLoaded',()=>document.body.classList.remove('is-gallery-maintenance'));
  });
  await page.goto('gallery/',{waitUntil:'domcontentloaded'});
  const toolbar=page.locator('.gallery-toolbar');
  const top=toolbar.getByRole('button',{name:'一番上に戻る'});
  const auto=toolbar.getByRole('button',{name:'自動再生'});
  const press=button=>info.project.use.hasTouch?button.tap():button.click();
  const grid=page.locator('.gallery-grid');
  await expect(page.locator('#showcase')).toBeAttached();
  for(const mode of ['cards','photos','show']){
    const button=toolbar.locator('[data-gallery-view="'+mode+'"]');
    await press(button);
    await expect(grid).toHaveAttribute('data-gallery-view',mode);
    await expect(page.locator('#gallery-art')).toBeVisible({visible:mode==='show'||page.viewportSize().width>768});
    await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    await expect(top).toBeInViewport();
    await capture(page,info,mode+'-bottom.png');
    if(info.project.use.hasTouch)await top.tap();
    else await top.press('Enter');
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
    await expect(button).toBeFocused();
    await expect(grid).toHaveAttribute('data-gallery-view',mode);
    await expect(page.locator('[data-gallery-filter-current]')).toHaveText('調');
    await capture(page,info,mode+'-top.png');
  }
  await expect(auto).toHaveAttribute('aria-pressed','false');
  await press(auto);
  await expect(auto).toHaveAttribute('aria-pressed','true');
  const current=page.locator('#showcase button[data-current=true]:not([hidden]) img');
  const first=await current.getAttribute('src');
  await expect(current).not.toHaveAttribute('src',first,{timeout:12000});
  await capture(page,info,'playing.png');
  await press(auto);
  await expect(auto).toHaveAttribute('aria-pressed','false');
  const stopped=await page.evaluate(()=>scrollY);
  await capture(page,info,'paused.png');
  expect(await page.evaluate(()=>scrollY)).toBe(stopped);
  await page.evaluate(()=>{
    const stage=document.querySelector('#showcase');
    scrollTo({top:scrollY+stage.getBoundingClientRect().top-parseFloat(stage.style.getPropertyValue('--stage-top'))+2.025*innerHeight,behavior:'instant'});
  });
  const cards=page.locator('#showcase button[aria-hidden=false]:not([hidden])');
  await expect(cards).toHaveCount(3);
  await cards.evaluateAll(nodes=>Promise.all(nodes.map(n=>n.querySelector('img').decode())));
  await capture(page,info,'flow.png');
  // Record the actual hit before the gallery opens the modal. The cards move
  // between Playwright commands, so a previously sampled src can be stale.
  await page.locator('#showcase').evaluate(stage=>{
    stage.addEventListener('click',event=>{
      const card=event.target.closest('button');
      if(card) stage.dataset.tapped=card.querySelector('img').getAttribute('src');
    },{capture:true,once:true});
  });
  const box=await current.boundingBox();
  await press(auto);
  const x=box.x+box.width/2, y=box.y+box.height/2;
  if(info.project.use.hasTouch)await page.touchscreen.tap(x,y);
  else await page.mouse.click(x,y);
  await expect(page.locator('#gallery-modal')).toBeVisible();
  await expect(auto).toHaveAttribute('aria-pressed','false');
  const image=await page.locator('#showcase').getAttribute('data-tapped');
  expect(image).toBeTruthy();
  await expect(page.locator('#gallery-modal-image')).toHaveAttribute('src',image);
  await expect(current).toBeHidden();
  await capture(page,info,'modal.png');
  await press(page.locator('.gallery-modal-close'));
  await press(auto);
  await press(top);
  await expect(auto).toHaveAttribute('aria-pressed','false');
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
  await press(toolbar.locator('[data-gallery-view=cards]'));
  await expect(toolbar.getByRole('button',{name:'演出'})).toBeVisible();
  await capture(page,info,'return.png');
  expect(errors).toEqual([]);
});
