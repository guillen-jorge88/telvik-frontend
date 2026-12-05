import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DynamicStepForm } from './dynamic-step-form';

describe('DynamicStepForm', () => {
  let component: DynamicStepForm;
  let fixture: ComponentFixture<DynamicStepForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicStepForm],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicStepForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
