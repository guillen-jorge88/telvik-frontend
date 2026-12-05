import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TransitionLog } from '../../models/transition-log.model';
import { WorkflowHistory } from './workflow-history';

const SAMPLE_LOGS: TransitionLog[] = [
  {
    id: 'log-1',
    instanceId: 'inst-1',
    fromState: 'DRAFT',
    toState: 'SUBMITTED',
    event: 'SUBMIT',
    payload: { title: 'Compra de licencia', amount: 150 },
    timestamp: '2026-12-05T23:00:00.000Z',
  },
];

describe('WorkflowHistory', () => {
  let component: WorkflowHistory;
  let fixture: ComponentFixture<WorkflowHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowHistory],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debe mostrar el mensaje vacío cuando no hay registros de transición', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h3')?.textContent).toContain('Historial de transiciones (0)');
    expect(compiled.querySelector('.empty-state')?.textContent).toContain(
      'Aún no se han registrado transiciones en esta instancia.',
    );
  });

  it('debe renderizar las tarjetas con la transición, el evento y el payload', async () => {
    fixture.componentRef.setInput('logs', SAMPLE_LOGS);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h3')?.textContent).toContain('Historial de transiciones (1)');

    const card = compiled.querySelector('.log-card');
    expect(card?.querySelector('.log-transition')?.textContent).toContain('DRAFT');
    expect(card?.querySelector('.log-transition')?.textContent).toContain('SUBMITTED');
    expect(card?.querySelector('.event-tag')?.textContent).toContain('SUBMIT');
    expect(card?.querySelector('.log-payload')?.textContent).toContain(
      '"title": "Compra de licencia"',
    );
  });
});
