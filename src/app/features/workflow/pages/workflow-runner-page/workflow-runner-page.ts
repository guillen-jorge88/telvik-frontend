import { Component, computed, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { finalize } from 'rxjs';
import { WorkflowApi } from '../../services/workflow-api';
import { StepFieldSchema, WorkflowEventName } from '../../models/workflow-definition.model';
import { WorkflowInstance } from '../../models/workflow-instance.model';
import { TransitionLog } from '../../models/transition-log.model';
import {
  DynamicStepForm,
  SubmitStepEvent,
} from '../../components/dynamic-step-form/dynamic-step-form';
import { WorkflowHistory } from '../../components/workflow-history/workflow-history';

export type WorkflowDefinitionId = 'approval-request' | 'support-ticket';

/**
 * Orquesta la ejecución de instancias de flujo en el frontend:
 * crea instancias, carga el esquema del paso actual, despacha eventos y actualiza el historial.
 */
@Component({
  selector: 'app-workflow-runner-page',
  imports: [JsonPipe, DynamicStepForm, WorkflowHistory],
  templateUrl: './workflow-runner-page.html',
  styleUrl: './workflow-runner-page.scss',
})
export class WorkflowRunnerPage {
  /* Inyectamos el servicio HTTP y gestionamos el estado de pantalla con signals. */
  private readonly workflowApi = inject(WorkflowApi);

  readonly selectedDefinitionId = signal<WorkflowDefinitionId>('approval-request'); // Flujo seleccionado para crear instancia
  readonly instance = signal<WorkflowInstance | null>(null); // Instancia activa del flujo
  readonly stepSchema = signal<StepFieldSchema[]>([]); // Campos correspondientes al estado actual
  readonly history = signal<TransitionLog[]>([]); // Historial de transiciones de la instancia
  readonly loading = signal<boolean>(false); // Indica si existe una petición HTTP en curso
  readonly errorMessage = signal<string | null>(null); // Mensaje de error del backend o red

  /* Bloquea nuevas acciones si la instancia ya alcanzó un estado terminal. */
  readonly isFinalState = computed(() => {
    const current = this.instance()?.currentState;
    return (
      current === 'APPROVED' ||
      current === 'REJECTED' ||
      current === 'RESOLVED' ||
      current === 'CLOSED'
    );
  });

  /* Determina qué eventos mostrar según el estado actual de la instancia. */
  readonly availableEvents = computed<WorkflowEventName[]>(() => {
    const state = this.instance()?.currentState;
    if (!state || this.isFinalState()) {
      return [];
    }
    if (state === 'DRAFT') {
      return ['SUBMIT'];
    }
    if (state === 'SUBMITTED') {
      return ['APPROVE', 'REJECT'];
    }
    if (state === 'OPEN') {
      return ['START'];
    }
    if (state === 'IN_PROGRESS') {
      return ['RESOLVE', 'CLOSE'];
    }
    return [];
  });

  /* Limita qué campos entran al payload según el evento cuando el paso tiene acciones excluyentes. */
  readonly allowedFieldsByEvent = computed<Record<WorkflowEventName, string[]>>(() => {
    const state = this.instance()?.currentState;
    if (state === 'IN_PROGRESS') {
      const restrictedFields: Record<WorkflowEventName, string[]> = {
        RESOLVE: ['resolution'],
        CLOSE: ['closeReason'],
      };
      return restrictedFields;
    }
    return {};
  });

  /**
   * Actualiza la definición de flujo elegida desde el selector de la cabecera.
   * @param definitionId Identificador del flujo seleccionado.
   * @returns Nada (`void`).
   */
  onSelectDefinition(definitionId: string): void {
    if (definitionId === 'support-ticket' || definitionId === 'approval-request') {
      this.selectedDefinitionId.set(definitionId);
    }
  }

  /**
   * Crea una nueva instancia del flujo seleccionado y consulta su esquema e historial.
   * @returns Nada (`void`).
   */
  createNewInstance(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.workflowApi
      .createInstance(this.selectedDefinitionId())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (created) => {
          this.instance.set(created);
          this.refreshStepSchemaAndHistory(created.id);
        },
        error: (err) => {
          this.errorMessage.set(this.extractErrorMessage(err));
        },
      });
  }

  /**
   * Envía el evento y payload desde `DynamicStepForm` y refresca instancia, esquema e historial.
   * @param eventData Evento seleccionado y payload tipado del formulario.
   * @returns Nada (`void`).
   */
  handleDispatch(eventData: SubmitStepEvent): void {
    const currentInstance = this.instance();
    if (!currentInstance) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.workflowApi
      .dispatchEvent(currentInstance.id, eventData.event, eventData.payload)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.instance.set(response.instance);
          this.refreshStepSchemaAndHistory(response.instance.id);
        },
        error: (err) => {
          this.errorMessage.set(this.extractErrorMessage(err));
        },
      });
  }

  /**
   * Actualiza en paralelo el esquema del paso actual y la bitácora de transiciones.
   * @param instanceId Identificador único de la instancia.
   * @returns Nada (`void`).
   */
  private refreshStepSchemaAndHistory(instanceId: string): void {
    this.workflowApi.getCurrentStepSchema(instanceId).subscribe({
      next: (schema) => this.stepSchema.set(schema),
      error: (err) => this.errorMessage.set(this.extractErrorMessage(err)),
    });

    this.workflowApi.getHistory(instanceId).subscribe({
      next: (logs) => this.history.set(logs),
      error: (err) => this.errorMessage.set(this.extractErrorMessage(err)),
    });
  }

  /**
   * Extrae un mensaje comprensible desde respuestas HTTP de NestJS o fallos de conexión.
   * @param err Error recibido en el manejador `error` del observable.
   * @returns Mensaje listo para mostrar al usuario.
   */
  private extractErrorMessage(err: unknown): string {
    const httpErr = err as { error?: { message?: string | string[] }; message?: string };
    const backendMsg = httpErr?.error?.message;

    if (Array.isArray(backendMsg)) {
      return backendMsg.join(' ');
    }
    if (typeof backendMsg === 'string') {
      return backendMsg;
    }
    return httpErr?.message ?? 'Error inesperado al comunicar con el motor de flujos.';
  }
}
