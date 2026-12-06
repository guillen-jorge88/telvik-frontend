import { Component, effect, inject, input, output } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { StepFieldSchema, WorkflowEventName } from '../../models/workflow-definition.model';

export interface SubmitStepEvent {
  event: WorkflowEventName; // Evento a despachar (ej. "SUBMIT", "APPROVE", "REJECT")
  payload: Record<string, unknown>; // Valores tipados listos para el backend
}

/**
 * Construye un formulario reactivo a partir del `StepFieldSchema` del paso actual
 * y emite el evento seleccionado junto con su `payload` normalizado.
 */
@Component({
  selector: 'app-dynamic-step-form',
  imports: [ReactiveFormsModule],
  templateUrl: './dynamic-step-form.html',
  styleUrl: './dynamic-step-form.scss',
})
export class DynamicStepForm {
  /* Inyectamos FormBuilder y definimos señales de entrada y salida. */
  private readonly fb = inject(FormBuilder);

  readonly schema = input<StepFieldSchema[]>([]); // Campos configurados para el estado actual
  readonly disabled = input<boolean>(false); // Bloquea controles en estados finales o carga
  readonly availableEvents = input<WorkflowEventName[]>(['SUBMIT']); // Eventos habilitados en el paso
  readonly allowedFieldsByEvent = input<Record<WorkflowEventName, string[]>>({}); // Campos permitidos por evento

  readonly submitEvent = output<SubmitStepEvent>(); // Emite el evento y el payload construido

  form: FormGroup = this.fb.group({}); // Grupo de controles reactivos generado dinámicamente

  constructor() {
    /* Reconstruimos el formulario cada vez que cambian los campos o el estado de bloqueo. */
    effect(() => {
      const fields = this.schema();
      const isDisabled = this.disabled();
      this.buildForm(fields, isDisabled);
    });
  }

  /**
   * Crea los controles del `FormGroup` según cada `StepFieldSchema` del paso.
   * @param fields Lista de campos definidos para el estado actual.
   * @param isDisabled Indica si los controles deben inicializarse deshabilitados.
   * @returns Nada (`void`).
   */
  private buildForm(fields: StepFieldSchema[], isDisabled: boolean): void {
    const controls: Record<string, FormControl> = {};

    for (const field of fields) {
      const initialValue = this.getDefaultValue(field);
      const validators = field.required ? [Validators.required] : [];

      controls[field.name] = new FormControl(
        { value: initialValue, disabled: isDisabled },
        validators,
      );
    }

    this.form = this.fb.group(controls);
  }

  /**
   * Calcula el valor inicial por defecto acorde al tipo del campo.
   * @param field Definición del campo en el esquema.
   * @returns Valor inicial para el control reactivo.
   */
  private getDefaultValue(field: StepFieldSchema): unknown {
    switch (field.type) {
      case 'boolean':
        return false;
      case 'number':
        return null;
      case 'select':
        return field.options?.[0] ?? '';
      case 'text':
      default:
        return '';
    }
  }

  /**
   * Valida el formulario, convierte los valores numéricos y emite el evento al padre.
   * @param event Nombre del evento a despachar (por defecto "SUBMIT").
   * @returns Nada (`void`).
   */
  onDispatch(event: WorkflowEventName = 'SUBMIT'): void {
    if (this.disabled()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const rawValues = this.form.getRawValue() as Record<string, unknown>;
    const payload: Record<string, unknown> = {};
    const allowedFields = this.allowedFieldsByEvent()[event];
    const allowedSet = allowedFields ? new Set(allowedFields) : null;

    /*
     * Convertimos valores de campos `number` a número real y filtramos campos
     * no asociados al evento cuando el paso define restricciones por acción.
     */
    for (const field of this.schema()) {
      if (allowedSet && !allowedSet.has(field.name)) {
        continue;
      }

      const raw = rawValues[field.name];

      if (raw === '' || raw === null || raw === undefined) {
        continue;
      }

      if (field.type === 'number') {
        const numericValue = Number(raw);
        if (!Number.isNaN(numericValue)) {
          payload[field.name] = numericValue;
        }
      } else {
        payload[field.name] = raw;
      }
    }

    this.submitEvent.emit({ event, payload });
  }
}
