import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { Message } from 'primeng/message';
import { Avatar } from 'primeng/avatar';
import { TableModule } from 'primeng/table';
import { Portal, Visit, gp } from './portal';
import { focusStep } from './focus';

@Component({
  imports: [Button, Card, Message, TableModule],
  styles: `
    .history {
      display: block;
      border: 1px solid var(--line);
      border-radius: var(--round);
      overflow: hidden;
      --p-datatable-header-cell-background: var(--paper);
    }
    .history th,
    .history td {
      color: var(--muted);
      font-size: var(--p-form-field-sm-font-size);
      padding: var(--space) calc(1.5 * var(--space));
    }
    .history strong {
      display: block;
      margin-bottom: 0.2em;
      font-size: 1rem;
    }
    .history :is(th, td):last-child {
      text-align: right;
    }
    @media (max-width: 38em) {
      .history th,
      .history td {
        padding-inline: calc(0.6 * var(--space));
      }
      .history strong {
        font-size: inherit;
      }
    }
  `,
  template: ` <div class="page">
    <div class="row">
      <div role="heading" aria-level="1" tabindex="-1">Appointments</div>
      @if (!booking) {
        <p-button class="book" label="Book appointment" (onClick)="step(true)" />
      }
    </div>
    @if (booking) {
      <p-card
        ><div class="stack">
          <div role="heading" aria-level="2" data-step tabindex="-1">
            {{ selected ? 'Review appointment' : 'Choose an appointment' }}
          </div>
          <div>In person with {{ gp.name }} at {{ gp.surgery }}</div>
          @if (selected) {
            <strong>{{ selected.date }}, {{ selected.time }}</strong>
            <div class="buttons">
              <p-button label="Confirm booking" (onClick)="confirm(selected)" /><p-button
                [outlined]="true"
                label="Change time"
                (onClick)="step(true)"
              />
            </div>
          } @else {
            <div class="slots">
              @for (slot of store.slots(); track slot.id) {
                <p-button
                  [outlined]="true"
                  [fluid]="true"
                  [label]="slot.date + ', ' + slot.time"
                  (onClick)="step(true, slot)"
                />
              } @empty {
                <div>No appointments available.</div>
                <p-button label="Contact reception" (onClick)="router.navigateByUrl('/gp')" />
              }
            </div>
          }
          <p-button [text]="true" label="Cancel" (onClick)="step(false)" /></div
      ></p-card>
    } @else {
      @if (note) {
        <p-message severity="success">{{ note }}</p-message>
      }
      <div role="heading" aria-level="2">Upcoming</div>
      @for (v of store.visits(); track v.id) {
        <p-card
          ><div class="row">
            <strong>{{ v.date }}, {{ v.time }}</strong
            ><span>{{ gp.name }} · {{ gp.surgery }}</span>
          </div></p-card
        >
      }
      @if (store.past().length) {
        <div role="heading" aria-level="2">Past appointments</div>
        <p-table
          class="history"
          [value]="store.past()"
          [paginator]="true"
          [rows]="5"
          [showFirstLastIcon]="false"
        >
          <ng-template #header>
            <tr>
              <th scope="col">Physician</th>
              <th scope="col">Location</th>
              <th scope="col">Date</th>
            </tr>
          </ng-template>
          <ng-template #body let-visit>
            <tr>
              <td>
                <strong>{{ visit.name }}</strong
                >{{ visit.role }}
              </td>
              <td>{{ visit.location }}</td>
              <td>{{ visit.date }}</td>
            </tr>
          </ng-template>
        </p-table>
      }
    }
  </div>`,
})
export class Appointments {
  store = inject(Portal);
  router = inject(Router);
  gp = gp;
  booking = false;
  selected?: Visit;
  note = '';
  step(open: boolean, slot?: Visit) {
    this.note = '';
    this.booking = open;
    this.selected = slot;
    focusStep(open ? undefined : '.book button');
  }
  confirm(slot: Visit) {
    if (this.store.book(slot.id)) {
      this.step(false);
      this.note = `Appointment booked for ${slot.date}, ${slot.time}.`;
    }
  }
}
@Component({
  imports: [Button, Card, Message],
  template: ` <div class="page">
    <div role="heading" aria-level="1" tabindex="-1">Prescriptions</div>
    @if (selected) {
      <p-card
        ><div class="stack">
          <div data-step tabindex="-1" role="heading" aria-level="2">
            Request a repeat prescription?
          </div>
          <strong>{{ selected }}</strong>
          <div>Your request will need to be reviewed by {{ gp.name }}.</div>
          <div class="buttons">
            <p-button label="Confirm request" (onClick)="close(true)" /><p-button
              label="Cancel"
              [text]="true"
              (onClick)="close(false)"
            />
          </div></div
      ></p-card>
    } @else {
      @if (note) {
        <p-message severity="success">{{ note }}</p-message>
      }
      <div role="heading" aria-level="2">Current medicines</div>
      @for (m of store.medicines(); track m.name) {
        <p-card
          ><div class="row" [id]="'med' + $index" tabindex="-1">
            <div>
              <strong>{{ m.name }}</strong>
              <div class="description">
                {{ m.requested ? 'Requested — awaiting GP review' : 'Available to request' }}
              </div>
            </div>
            @if (!m.requested) {
              <p-button
                [outlined]="true"
                label="Request repeat"
                [ariaLabel]="'Request repeat for ' + m.name"
                (onClick)="choose(m.name, $index)"
              />
            }</div
        ></p-card>
      }
    }
  </div>`,
})
export class Prescriptions {
  store = inject(Portal);
  gp = gp;
  selected = '';
  note = '';
  index = 0;
  choose(name: string, index: number) {
    this.selected = name;
    this.index = index;
    this.note = '';
    focusStep();
  }
  close(confirm: boolean) {
    if (confirm && this.store.request(this.selected))
      this.note = `Repeat requested for ${this.selected}.`;
    this.selected = '';
    focusStep('#med' + this.index + (confirm ? '' : ' button'));
  }
}
@Component({
  imports: [Button, Card, Avatar],
  template: ` <div class="page">
    <div role="heading" aria-level="1" tabindex="-1">Your GP</div>
    <p-card
      ><div class="stack">
        <div class="profile">
          <p-avatar label="PS" size="xlarge" shape="circle" />
          <div>
            <div role="heading" aria-level="2">{{ gp.name }}</div>
            General practitioner
          </div>
        </div>
        <div>
          Dr Shah is a family GP with a special interest in preventive care and supporting people
          with long-term conditions.
        </div>
      </div></p-card
    >
    <p-card
      ><div class="stack">
        <div role="heading" aria-level="2">{{ gp.surgery }}</div>
        <div>18 Willow Lane, London, N1 8HP</div>
        <div>Monday to Friday, 08:00–18:30</div>
        @if (!contact) {
          <p-button label="Contact reception" (onClick)="show()" />
        } @else {
          <div class="buttons">
            <strong data-step tabindex="-1">Reception: {{ gp.phone }}</strong
            ><p-button [outlined]="true" label="Copy number" (onClick)="copy()" />
          </div>
          <div role="status">{{ feedback() }}</div>
        }
      </div></p-card
    ><p-button label="Change GP" [disabled]="true" [outlined]="true" />
  </div>`,
})
export class GP {
  gp = gp;
  contact = false;
  feedback = signal('');
  show() {
    this.contact = true;
    focusStep();
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(gp.phone);
      this.feedback.set('Number copied.');
    } catch {
      this.feedback.set('Select the phone number above to copy it manually.');
    }
  }
}
