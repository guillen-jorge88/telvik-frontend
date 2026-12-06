import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkflowApi } from '../../services/workflow-api';
import { WorkflowRunnerPage } from './workflow-runner-page';

const MOCK_INSTANCE = {
  id: 'inst-100',
  definitionId: 'approval-request',
  definitionVersion: 1,
  currentState: 'DRAFT',
  context: {},
  createdAt: '2026-12-05T23:00:00.000Z',
  updatedAt: '2026-12-05T23:00:00.000Z',
};

const MOCK_TICKET_INSTANCE = {
  id: 'ticket-100',
  definitionId: 'support-ticket',
  definitionVersion: 1,
  currentState: 'OPEN',
  context: {},
  createdAt: '2026-12-05T23:00:00.000Z',
  updatedAt: '2026-12-05T23:00:00.000Z',
};

describe('WorkflowRunnerPage', () => {
  let component: WorkflowRunnerPage;
  let fixture: ComponentFixture<WorkflowRunnerPage>;

  const apiMock = {
    createInstance: vi.fn(),
    getCurrentStepSchema: vi.fn(),
    getHistory: vi.fn(),
    dispatchEvent: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    apiMock.createInstance.mockReturnValue(of(MOCK_INSTANCE));
    apiMock.getCurrentStepSchema.mockReturnValue(
      of([
        { name: 'title', label: 'Título de la solicitud', type: 'text', required: true },
        { name: 'amount', label: 'Monto', type: 'number', required: true },
      ]),
    );
    apiMock.getHistory.mockReturnValue(of([]));
    apiMock.dispatchEvent.mockReturnValue(
      of({
        instance: {
          ...MOCK_INSTANCE,
          currentState: 'SUBMITTED',
          context: { title: 'Compra', amount: 500 },
        },
        log: {
          id: 'log-100',
          instanceId: 'inst-100',
          fromState: 'DRAFT',
          toState: 'SUBMITTED',
          event: 'SUBMIT',
          payload: { title: 'Compra', amount: 500 },
          timestamp: '2026-12-05T23:01:00.000Z',
        },
      }),
    );

    await TestBed.configureTestingModule({
      imports: [WorkflowRunnerPage],
      providers: [{ provide: WorkflowApi, useValue: apiMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowRunnerPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debe crear una instancia y cargar su esquema e historial', async () => {
    component.createNewInstance();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(apiMock.createInstance).toHaveBeenCalledWith('approval-request');
    expect(component.instance()?.id).toBe('inst-100');
    expect(component.instance()?.currentState).toBe('DRAFT');
    expect(component.stepSchema()).toHaveLength(2);
    expect(component.history()).toEqual([]);
  });

  it('debe despachar un evento y actualizar el estado y el historial', async () => {
    component.createNewInstance();
    component.handleDispatch({
      event: 'SUBMIT',
      payload: { title: 'Compra', amount: 500 },
    });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(apiMock.dispatchEvent).toHaveBeenCalledWith('inst-100', 'SUBMIT', {
      title: 'Compra',
      amount: 500,
    });
    expect(component.instance()?.currentState).toBe('SUBMITTED');
  });

  it('debe mostrar el mensaje de error si falla la creación de instancia', async () => {
    apiMock.createInstance.mockReturnValueOnce(
      throwError(() => ({ error: { message: 'Error de prueba en backend' } })),
    );

    component.createNewInstance();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.errorMessage()).toBe('Error de prueba en backend');
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.alert-error')?.textContent).toContain(
      'Error de prueba en backend',
    );
  });

  it('debe permitir crear support-ticket y calcular eventos y campos permitidos por paso', async () => {
    apiMock.createInstance.mockReturnValueOnce(of(MOCK_TICKET_INSTANCE));
    apiMock.getCurrentStepSchema.mockReturnValueOnce(
      of([
        { name: 'assignee', label: 'Responsable asignado', type: 'text', required: true },
        {
          name: 'priority',
          label: 'Prioridad',
          type: 'select',
          required: true,
          options: ['LOW', 'MEDIUM', 'HIGH'],
        },
      ]),
    );

    component.onSelectDefinition('support-ticket');
    component.createNewInstance();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(apiMock.createInstance).toHaveBeenCalledWith('support-ticket');
    expect(component.availableEvents()).toEqual(['START']);
    expect(component.allowedFieldsByEvent()).toEqual({});

    /* Simulamos el avance a IN_PROGRESS y verificamos acciones y restricciones de payload. */
    component.instance.set({
      ...MOCK_TICKET_INSTANCE,
      currentState: 'IN_PROGRESS',
      context: { assignee: 'Jose', priority: 'HIGH' },
    });

    expect(component.availableEvents()).toEqual(['RESOLVE', 'CLOSE']);
    expect(component.allowedFieldsByEvent()).toEqual({
      RESOLVE: ['resolution'],
      CLOSE: ['closeReason'],
    });
  });
});
