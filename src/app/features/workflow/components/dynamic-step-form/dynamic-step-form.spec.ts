import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StepFieldSchema } from '../../models/workflow-definition.model';
import { DynamicStepForm, SubmitStepEvent } from './dynamic-step-form';

const IN_PROGRESS_SCHEMA: StepFieldSchema[] = [
  {
    name: 'resolution',
    label: 'Detalle de resolución',
    type: 'text',
    required: false,
  },
  {
    name: 'closeReason',
    label: 'Motivo de cierre sin resolver',
    type: 'text',
    required: false,
  },
];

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

  it('debe crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debe enviar solo resolution al despachar RESOLVE cuando hay restricción por evento', async () => {
    fixture.componentRef.setInput('schema', IN_PROGRESS_SCHEMA);
    fixture.componentRef.setInput('availableEvents', ['RESOLVE', 'CLOSE']);
    fixture.componentRef.setInput('allowedFieldsByEvent', {
      RESOLVE: ['resolution'],
      CLOSE: ['closeReason'],
    });
    fixture.detectChanges();
    await fixture.whenStable();

    /* Llenamos ambos campos para verificar que RESOLVE filtra `closeReason`. */
    component.form.patchValue({
      resolution: 'Ticket resuelto en nivel 1',
      closeReason: 'No aplica',
    });

    const emitted: SubmitStepEvent[] = [];
    component.submitEvent.subscribe((evt) => emitted.push(evt));

    const emitSpy = vi.spyOn(component.submitEvent, 'emit');
    component.onDispatch('RESOLVE');

    expect(emitSpy).toHaveBeenCalledTimes(1);
    expect(emitted[0]).toEqual({
      event: 'RESOLVE',
      payload: { resolution: 'Ticket resuelto en nivel 1' },
    });
  });

  it('debe enviar solo closeReason al despachar CLOSE cuando hay restricción por evento', async () => {
    fixture.componentRef.setInput('schema', IN_PROGRESS_SCHEMA);
    fixture.componentRef.setInput('availableEvents', ['RESOLVE', 'CLOSE']);
    fixture.componentRef.setInput('allowedFieldsByEvent', {
      RESOLVE: ['resolution'],
      CLOSE: ['closeReason'],
    });
    fixture.detectChanges();
    await fixture.whenStable();

    /* Llenamos ambos campos para verificar que CLOSE filtra `resolution`. */
    component.form.patchValue({
      resolution: 'No resuelto',
      closeReason: 'Duplicado por el usuario',
    });

    const emitted: SubmitStepEvent[] = [];
    component.submitEvent.subscribe((evt) => emitted.push(evt));

    component.onDispatch('CLOSE');

    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toEqual({
      event: 'CLOSE',
      payload: { closeReason: 'Duplicado por el usuario' },
    });
  });
});
