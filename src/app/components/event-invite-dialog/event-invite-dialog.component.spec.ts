import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventInviteDialogComponent } from './event-invite-dialog.component';

describe('EventInviteDialogComponent', () => {
  let component: EventInviteDialogComponent;
  let fixture: ComponentFixture<EventInviteDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventInviteDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventInviteDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
