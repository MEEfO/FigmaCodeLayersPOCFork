import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { Textarea } from 'primeng/textarea';
import { Tag } from 'primeng/tag';
import { Portal, gp } from './portal';
import { focusStep } from './focus';
@Component({
  imports: [FormsModule, Card, Button, Textarea, Tag],
  template: ` <div class="page">
    <div class="row">
      <div role="heading" aria-level="1" tabindex="-1">Protected inbox</div>
      @if (!key) {
        <p-button class="new" label="New message" (onClick)="open('new')" />
      }
    </div>
    <div>For non-urgent messages only. Demo messages are not delivered.</div>
    @if (!key) {
      @for (t of store.threads(); track t.id) {
        <p-card class="conversation"
          ><div class="row">
            <div>
              <strong>{{ t.title }}</strong>
              <div class="description">{{ gp.name }}</div>
            </div>
            <div class="buttons">
              @if (t.unread) {
                <p-tag value="Unread" />
              }
              @if (store.drafts[t.id]) {
                <p-tag value="Draft" severity="secondary" />
              }
              <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
            </div>
          </div>
          <p-button
            styleClass="cover"
            [id]="'thread' + t.id"
            [ariaLabel]="t.title + (t.unread ? ', unread' : '')"
            (onClick)="open(t.id)"
        /></p-card>
      }
    } @else {
      <p-card
        ><div class="stack">
          <div role="heading" aria-level="2" data-step tabindex="-1">
            {{ thread()?.title || 'New message' }} · {{ gp.name }}
          </div>
          @for (m of thread()?.messages; track $index) {
            <div class="bubble" [class.mine]="m.sender === 'You'">
              <strong>{{ m.sender }}</strong>
              <div>{{ m.text }}</div>
            </div>
          }
          <label for="body">{{ key === 'new' ? 'Message' : 'Reply' }}</label>
          <textarea
            pTextarea
            id="body"
            rows="4"
            [fluid]="true"
            [(ngModel)]="store.drafts[key]"
            (ngModelChange)="sent = false"
          ></textarea>
          <div class="buttons">
            <p-button
              [label]="key === 'new' ? 'Send message' : 'Send reply'"
              [disabled]="!store.drafts[key]?.trim()"
              (onClick)="send()"
            />
            <p-button label="Back to inbox" [text]="true" (onClick)="back()" />
            @if (store.drafts[key]) {
              <p-button label="Discard draft" [text]="true" (onClick)="discard()" />
            }
          </div>
          <div role="status">{{ sent ? 'Message sent in demo.' : '' }}</div>
        </div></p-card
      >
    }
  </div>`,
})
export class Inbox {
  store = inject(Portal);
  gp = gp;
  key = '';
  sent = false;
  thread() {
    return this.store.threads().find((t) => t.id === this.key);
  }
  open(key: string) {
    this.key = key;
    this.sent = false;
    this.store.read(key);
    focusStep();
  }
  back() {
    focusStep(this.key === 'new' ? '.new button' : '#thread' + this.key + ' button');
    this.key = '';
  }
  discard() {
    delete this.store.drafts[this.key];
    focusStep('#body');
  }
  send() {
    const id = this.store.send(this.key);
    if (id) {
      this.key = id;
      this.sent = true;
      focusStep('#body');
    }
  }
}
