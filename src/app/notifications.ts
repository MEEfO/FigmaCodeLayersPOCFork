import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Portal } from './portal';

const icons = { inbox: 'mail', appointments: 'calendar_month', prescriptions: 'medication' };
interface Notice {
  route: keyof typeof icons;
  title: string;
  detail: string;
  age: string;
}

@Component({
  selector: 'portal-notifications',
  imports: [ButtonDirective],
  styleUrl: './notifications.scss',
  host: {
    '(document:click)': 'outside($event.target)',
    '(document:focusin)': 'outside($event.target)',
    '(document:keydown.escape)': 'dismiss()',
  },
  template: `
    <button
      pButton
      class="bell"
      type="button"
      (click)="open.set(!open())"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? 'notices' : null"
      [attr.aria-label]="'Notifications, ' + count() + ' unread'"
    >
      <span class="material-symbols-outlined" aria-hidden="true">notifications</span>
      @if (count()) {
        <span class="count">{{ count() }}</span>
      }
    </button>
    @if (open()) {
      <section id="notices" aria-label="Notifications">
        <div class="heading">
          <div role="heading" aria-level="2">Notifications</div>
          <button
            pButton
            class="all"
            type="button"
            [disabled]="!count()"
            (click)="read.set(today().map(titleOf))"
          >
            <span class="material-symbols-outlined" aria-hidden="true">done_all</span>Mark all as
            read
          </button>
        </div>
        @for (group of groups(); track group.name) {
          <div class="group">{{ group.name }}</div>
          @for (item of group.items; track item.title) {
            <button pButton class="notice" type="button" (click)="follow(item)">
              <span [class]="'material-symbols-outlined icon ' + item.route" aria-hidden="true">{{
                icons[item.route]
              }}</span>
              <span class="copy"
                ><strong>{{ item.title }}</strong
                ><span>{{ item.detail }}</span></span
              >
              <span class="when"
                >{{ item.age }}
                @if (group.name === 'Today' && !read().includes(item.title)) {
                  <span class="dot" role="img" aria-label="Unread"></span>
                }
              </span>
            </button>
          }
        }
      </section>
    }
  `,
})
export class Notifications {
  private host: ElementRef<HTMLElement> = inject(ElementRef);
  private router = inject(Router);
  private store = inject(Portal);
  icons = icons;
  open = signal(false);
  today = computed<Notice[]>(() => {
    const next = this.store.visits()[0];
    return [
      {
        route: 'inbox',
        title: 'New message from Dr Shah',
        detail: 'View it in your protected inbox',
        age: '5m ago',
      },
      {
        route: 'appointments',
        title: 'Appointment reminder',
        detail: next ? `${next.date} at ${next.time} · Dr Shah` : 'Dr Shah',
        age: '1h ago',
      },
      {
        route: 'prescriptions',
        title: 'Prescription ready for pick-up',
        detail: 'Collect from Willow Lane Pharmacy',
        age: '3h ago',
      },
    ];
  });
  earlier: Notice[] = [
    {
      route: 'inbox',
      title: 'Dr Shah sent a reply',
      detail: 'Open your conversation',
      age: 'Yesterday',
    },
    {
      route: 'appointments',
      title: 'GP appointment confirmed',
      detail: 'In person at Willow Lane Surgery',
      age: '2d ago',
    },
    {
      route: 'prescriptions',
      title: 'Prescription pick-up reminder',
      detail: 'Your pharmacy closes at 18:00',
      age: '3d ago',
    },
    {
      route: 'inbox',
      title: 'Message sent',
      detail: 'Your message was sent to Dr Shah',
      age: '4d ago',
    },
  ];
  groups = computed(() => [
    { name: 'Today', items: this.today() },
    { name: 'Earlier', items: this.earlier },
  ]);
  titleOf = (item: Notice) => item.title;
  read = signal<string[]>([]);
  count = computed(() => this.today().filter((item) => !this.read().includes(item.title)).length);
  follow(item: Notice) {
    if (!this.read().includes(item.title)) this.read.update((list) => [...list, item.title]);
    this.dismiss();
    this.router.navigateByUrl('/' + item.route);
  }
  outside(target: EventTarget | null) {
    if (this.open() && target instanceof Node && !this.host.nativeElement.contains(target))
      this.open.set(false);
  }
  dismiss() {
    if (!this.open()) return;
    this.open.set(false);
    this.host.nativeElement.querySelector<HTMLButtonElement>('.bell')?.focus();
  }
}
