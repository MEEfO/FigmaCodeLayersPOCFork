import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { Portal, schedule } from './portal';
import { providePrimeNG } from 'primeng/config';
import Lara from '@primeuix/themes/lara';

describe('Health Portal', () => {
  it('opens notifications, follows an alert and clears the remaining badge', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), providePrimeNG({ theme: { preset: Lara } })],
    });
    const fixture = TestBed.createComponent(App);
    const root: HTMLElement = fixture.nativeElement;
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise(requestAnimationFrame);
    const click = async (selector: string) => {
      root.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
      fixture.detectChanges();
      await new Promise(requestAnimationFrame);
    };
    await click('.bell');
    expect(root.querySelectorAll('.notice').length).toBe(7);
    expect(root.querySelectorAll('.dot').length).toBe(3);
    expect(root.querySelector('.bell')!.clientWidth).toBe(44);
    await click('.notice');
    expect(router.url).toBe('/inbox');
    expect(root.querySelector('.count')?.textContent).toBe('2');
    await click('.bell');
    await click('.all');
    expect(root.querySelector('.count')).toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(root.querySelector('#notices')).toBeNull();
    await click('.bell');
    await click('main');
    expect(root.querySelector('#notices')).toBeNull();
  });
  it('renders full-card actions, updates summaries across all flows and shows reception details', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), providePrimeNG({ theme: { preset: Lara } })],
    });
    const fixture = TestBed.createComponent(App);
    const root: HTMLElement = fixture.nativeElement;
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(root.textContent).toContain('Welcome back, Alex');
    const actions = root.querySelectorAll<HTMLButtonElement>('.cover');
    expect(actions.length).toBe(4);
    for (const action of actions) {
      const card = action.closest('p-card')!;
      expect(action.offsetWidth).toBeGreaterThan(card.clientWidth - 4);
      expect(action.offsetHeight).toBeGreaterThan(card.clientHeight - 4);
    }
    const click = async (selector: string) => {
      root.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    await click('.action .cover');
    expect(router.url).toBe('/appointments');
    const historyRows = () => root.querySelectorAll('.history tbody tr');
    expect(historyRows().length).toBe(5);
    expect(historyRows()[0].textContent).toContain('Dr Priya Shah');
    await click('.history .p-paginator-next');
    expect(historyRows().length).toBe(5);
    expect(historyRows()[0].textContent).toContain('Riverside Health Centre');
    await click('.history .p-paginator-next');
    expect(historyRows().length).toBe(2);
    await click('.book button');
    await click('.slots button');
    await click('.buttons button');
    expect(root.textContent).toContain('Appointment booked');
    await click('.back');
    expect(root.textContent).toContain('09:15');
    await click('.teal .cover');
    await click('#med0 button');
    await click('.buttons button');
    await click('.back');
    expect(root.textContent).toContain('1 available to request');
    await click('.amber .cover');
    await click('#threadreview button');
    const body = root.querySelector<HTMLTextAreaElement>('#body')!;
    body.value = 'Test reply';
    body.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await click('.buttons button');
    expect(root.textContent).toContain('Message sent in demo.');
    await click('.back');
    expect(root.textContent).toContain('All caught up');
    await click('.doctor .cover');
    await click('.stack button');
    expect(root.textContent).toContain('020 7946 0123');
  });
  it('skips the weekend and orders bookings, rejecting duplicate and exhausted slots', () => {
    const store = new Portal();
    store.initialise(new Date('2026-03-27T20:00Z'));
    const slots = store.slots();
    expect(slots[0].date).toBe('Mon 30 Mar');
    expect(slots.length).toBe(6);
    for (const slot of [...slots].reverse()) {
      expect(store.book(slot.id)).toBeTrue();
      expect(store.book(slot.id)).toBeFalse();
    }
    expect(store.visits()[0]).toEqual(slots[0]);
    expect(store.slots()).toEqual([]);
    expect(schedule(new Date('2026-03-29T23:30Z')).slots[0].date).toBe('Tue 31 Mar');
  });
  it('requests each eligible repeat once', () => {
    const store = new Portal();
    expect(store.available()).toBe(2);
    for (const m of store.medicines()) {
      expect(store.request(m.name)).toBe(!m.requested);
      expect(store.request(m.name)).toBeFalse();
    }
    expect(store.available()).toBe(0);
  });
  it('retains drafts per thread, marks read and sends trimmed text only once', () => {
    const store = new Portal();
    store.drafts['new'] = '  ';
    expect(store.send('new')).toBeUndefined();
    store.drafts['review'] = '  Thank you  ';
    store.read('review');
    expect(store.unread()).toBe(0);
    store.drafts['new'] = 'Question\nHello';
    store.send('new');
    expect(store.threads()[0].title).toBe('Question');
    expect(store.send('review')).toBe('review');
    expect(store.threads()[0].messages.at(-1)?.text).toBe('Thank you');
    expect(store.send('review')).toBeUndefined();
    expect(new Portal().unread()).toBe(1);
  });
});
