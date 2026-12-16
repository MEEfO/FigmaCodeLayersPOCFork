import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from 'primeng/button';
import { Avatar } from 'primeng/avatar';
import { Card } from 'primeng/card';
import { Tag } from 'primeng/tag';
import { Portal, gp } from './portal';

@Component({
  selector: 'portal-card',
  imports: [Button, Card, Tag],
  template: ` <p-card class="action" [class]="tone()">
    <svg class="waves" aria-hidden="true" viewBox="0 0 320 130" preserveAspectRatio="none">
      @for (i of lines; track i) {
        <path
          [attr.d]="
            'M 50 ' +
            (104 + i * 2) +
            ' C 175 ' +
            (-55 + i * 5) +
            ' 210 ' +
            (165 - i * 2) +
            ' 340 ' +
            (-30 + i * 4)
          "
        />
      }
    </svg>
    <span class="tile material-symbols-outlined" aria-hidden="true">{{ icon() }}</span>
    <div role="heading" aria-level="2">{{ title() }}</div>
    <div class="description">{{ description() }}</div>
    <div class="summary">
      <p-tag [rounded]="true" [value]="status()" /><span
        class="material-symbols-outlined"
        aria-hidden="true"
        >arrow_forward</span
      >
    </div>
    <p-button
      styleClass="cover"
      [ariaLabel]="title() + '. ' + description() + '. ' + status()"
      (onClick)="router.navigateByUrl(path())"
    />
  </p-card>`,
})
export class PortalCard {
  router = inject(Router);
  lines = Array.from({ length: 18 }, (_, i) => i);
  tone = input.required<string>();
  icon = input.required<string>();
  title = input.required<string>();
  description = input.required<string>();
  path = input.required<string>();
  status = input.required<string>();
}
@Component({
  imports: [PortalCard, Avatar, Card, Button],
  template: ` <div role="heading" aria-level="1" tabindex="-1">
      Welcome back, {{ store.patient.name.split(' ')[0] }}
    </div>
    <div class="intro">Manage your healthcare in one place.</div>
    <div class="options">
      <portal-card
        tone="indigo"
        icon="calendar_month"
        title="Appointments"
        description="View or book a GP appointment"
        path="/appointments"
        [status]="next()"
      />
      <portal-card
        tone="teal"
        icon="pill"
        title="Prescriptions"
        description="View medicines and request repeats"
        path="/prescriptions"
        [status]="
          store.available() ? store.available() + ' available to request' : 'No repeats available'
        "
      />
      <portal-card
        tone="amber"
        icon="mail"
        title="Protected inbox"
        description="Read and send messages to your GP"
        path="/inbox"
        [status]="
          store.unread()
            ? store.unread() + ' unread message' + (store.unread() === 1 ? '' : 's')
            : 'All caught up'
        "
      />
    </div>
    <div class="gp-title" role="heading" aria-level="2">Your GP</div>
    <p-card class="doctor"
      ><div class="profile">
        <p-avatar label="PS" shape="circle" size="xlarge" />
        <div>
          <strong>{{ gp.name }}</strong>
          <div class="clinic">
            <span class="material-symbols-outlined" aria-hidden="true">location_on</span
            >{{ gp.surgery }}
          </div>
        </div>
        <span class="details"
          >View GP details
          <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span></span
        >
        <p-button
          styleClass="cover"
          ariaLabel="View GP details for Dr Priya Shah"
          (onClick)="router.navigateByUrl('/gp')"
        /></div
    ></p-card>`,
})
export class Home {
  store = inject(Portal);
  router = inject(Router);
  gp = gp;
  next() {
    const v = this.store.visits()[0];
    return v ? `Next: ${v.date}, ${v.time}` : 'No upcoming appointments';
  }
}
