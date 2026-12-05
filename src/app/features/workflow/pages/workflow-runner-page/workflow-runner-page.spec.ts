import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkflowRunnerPage } from './workflow-runner-page';

describe('WorkflowRunnerPage', () => {
  let component: WorkflowRunnerPage;
  let fixture: ComponentFixture<WorkflowRunnerPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowRunnerPage],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowRunnerPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
