import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RaffleLinkDialogComponent } from './raffle-link-dialog.component';

describe('RaffleLinkDialogComponent', () => {
  let component: RaffleLinkDialogComponent;
  let fixture: ComponentFixture<RaffleLinkDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RaffleLinkDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RaffleLinkDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
